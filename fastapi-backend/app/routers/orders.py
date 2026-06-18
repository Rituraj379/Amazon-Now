from datetime import datetime, timezone
from typing import Any, Optional
from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from ..dependencies import current_user
from ..store import load_store, save_store
from .. import paypal_client

router = APIRouter(prefix="/api/orders", tags=["orders"])

# The app prices everything in INR, but the demo PayPal sandbox account is
# USD-based. Convert to a sane USD value (a raw INR number sent as USD is huge
# and gets declined). The app UI continues to display INR.
INR_TO_USD = 83


def _utc_now() -> str:
    return datetime.now(timezone.utc).isoformat()


class AddressSnapshot(BaseModel):
    """Immutable address snapshot stored with an order at creation time.

    This is an embedded copy of the shipping address — not a reference to a live
    address record. Once stored, it must never be modified by any user operation.
    """

    fullName: str = Field(..., min_length=1)
    mobileNumber: str = Field(..., min_length=1)
    addressLine1: str = Field(..., min_length=1)
    addressLine2: Optional[str] = ""
    city: str = Field(..., min_length=1)
    state: str = Field(..., min_length=1)
    postalCode: str = Field(..., min_length=1)
    country: str = Field(..., min_length=1)
    landmark: Optional[str] = ""


@router.get("/mine")
def my_orders(user_info: dict[str, Any] = Depends(current_user)) -> list[dict[str, Any]]:
    return [order for order in load_store()["orders"] if order["user"] == user_info["_id"]]


@router.post("")
def create_order(
    payload: dict[str, Any],
    user_info: dict[str, Any] = Depends(current_user),
) -> dict[str, Any]:
    if not payload.get("orderItems"):
        raise HTTPException(status_code=400, detail="Cart is empty")

    # Validate and extract the address snapshot from the payload.
    # The snapshot is stored as an immutable embedded object — no reference ID.
    raw_address = payload.get("shippingAddress")
    if not raw_address:
        raise HTTPException(
            status_code=400, detail="shippingAddress is required"
        )

    try:
        snapshot = AddressSnapshot(**raw_address)
    except Exception:
        raise HTTPException(
            status_code=400,
            detail="shippingAddress must include all required fields: fullName, mobileNumber, addressLine1, city, state, postalCode, country",
        )

    order = {
        "_id": f"ord_{uuid4().hex}",
        "orderItems": payload["orderItems"],
        # Store the validated address snapshot as a plain dict — immutable once saved.
        "shippingAddress": snapshot.model_dump(),
        "paymentMethod": payload.get("paymentMethod", "PayPal"),
        "itemsPrice": payload.get("itemsPrice", 0),
        "shippingPrice": payload.get("shippingPrice", 0),
        "taxPrice": payload.get("taxPrice", 0),
        "totalPrice": payload.get("totalPrice", 0),
        "user": user_info["_id"],
        "isPaid": False,
        "paidAt": None,
        "paymentResult": None,
        "isDelivered": False,
        "deliveredAt": None,
        "createdAt": _utc_now(),
    }

    store = load_store()
    store["orders"].append(order)
    save_store(store)
    return {"message": "New order created.", "order": order}


@router.get("/{order_id}")
def order_details(
    order_id: str,
    user_info: dict[str, Any] = Depends(current_user),
) -> dict[str, Any]:
    order = next((item for item in load_store()["orders"] if item["_id"] == order_id), None)
    if not order or order["user"] != user_info["_id"]:
        raise HTTPException(status_code=404, detail="Order not found.")
    return order


@router.put("/{order_id}/pay")
def pay_order(
    order_id: str,
    payment_result: dict[str, Any],
    user_info: dict[str, Any] = Depends(current_user),
) -> dict[str, Any]:
    store = load_store()
    order = next((item for item in store["orders"] if item["_id"] == order_id), None)
    if not order or order["user"] != user_info["_id"]:
        raise HTTPException(status_code=404, detail="Order not found.")

    order["isPaid"] = True
    order["paidAt"] = _utc_now()
    order["paymentResult"] = {
        "id": payment_result.get("id"),
        "status": payment_result.get("status"),
        "update_time": payment_result.get("update_time"),
        "email_address": payment_result.get("email_address"),
    }
    save_store(store)
    return {"message": "Order paid.", "order": order}


@router.post("/{order_id}/paypal/create-order")
def paypal_create_order(
    order_id: str,
    user_info: dict[str, Any] = Depends(current_user),
) -> dict[str, Any]:
    order = next(
        (item for item in load_store()["orders"] if item["_id"] == order_id), None
    )
    if not order or order["user"] != user_info["_id"]:
        raise HTTPException(status_code=404, detail="Order not found.")
    if order.get("isPaid"):
        raise HTTPException(status_code=400, detail="Order is already paid.")

    usd_value = f"{order['totalPrice'] / INR_TO_USD:.2f}"
    try:
        result = paypal_client.create_order(usd_value, "USD")
    except paypal_client.PayPalError as exc:
        raise HTTPException(status_code=502, detail=f"PayPal error: {exc}")
    return {"id": result["id"]}


@router.post("/{order_id}/paypal/capture-order")
def paypal_capture_order(
    order_id: str,
    payload: dict[str, Any],
    user_info: dict[str, Any] = Depends(current_user),
) -> dict[str, Any]:
    paypal_order_id = payload.get("paypalOrderId")
    if not paypal_order_id:
        raise HTTPException(status_code=400, detail="paypalOrderId is required.")

    store = load_store()
    order = next((item for item in store["orders"] if item["_id"] == order_id), None)
    if not order or order["user"] != user_info["_id"]:
        raise HTTPException(status_code=404, detail="Order not found.")

    try:
        capture = paypal_client.capture_order(paypal_order_id)
    except paypal_client.PayPalError as exc:
        raise HTTPException(status_code=502, detail=f"PayPal error: {exc}")

    if capture.get("status") != "COMPLETED":
        raise HTTPException(
            status_code=400, detail=f"Payment not completed: {capture.get('status')}"
        )

    payer = capture.get("payer", {})
    order["isPaid"] = True
    order["paidAt"] = _utc_now()
    order["paymentResult"] = {
        "id": capture.get("id"),
        "status": capture.get("status"),
        "update_time": _utc_now(),
        "email_address": payer.get("email_address"),
    }
    save_store(store)
    return {"message": "Order paid.", "order": order}


@router.put("/{order_id}/cancel")
def cancel_order(
    order_id: str,
    user_info: dict[str, Any] = Depends(current_user),
) -> dict[str, Any]:
    store = load_store()
    order = next((item for item in store["orders"] if item["_id"] == order_id), None)
    if not order or order["user"] != user_info["_id"]:
        raise HTTPException(status_code=404, detail="Order not found.")

    if order.get("isDelivered"):
        raise HTTPException(
            status_code=400, detail="Delivered orders cannot be cancelled."
        )

    if order.get("isCancelled"):
        return {"message": "Order already cancelled.", "order": order}

    order["isCancelled"] = True
    order["cancelledAt"] = _utc_now()
    save_store(store)
    return {"message": "Order cancelled.", "order": order}
