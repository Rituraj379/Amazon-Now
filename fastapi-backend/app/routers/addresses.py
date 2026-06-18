import re
from datetime import datetime, timezone
from typing import Any
from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, field_validator

from ..dependencies import current_user
from ..store import load_store, save_store

router = APIRouter(prefix="/api/users/addresses", tags=["addresses"])

MAX_ADDRESSES = 10

ALLOWED_COUNTRIES = [
    "India",
    "United States",
    "United Kingdom",
    "Canada",
    "Australia",
    "Germany",
    "France",
    "Japan",
    "China",
    "Brazil",
    "Mexico",
    "South Korea",
    "Italy",
    "Spain",
    "Netherlands",
    "Singapore",
    "New Zealand",
    "South Africa",
    "United Arab Emirates",
    "Saudi Arabia",
]


class AddressCreate(BaseModel):
    fullName: str
    mobileNumber: str
    addressLine1: str
    addressLine2: str = ""
    city: str
    state: str
    postalCode: str
    country: str
    landmark: str = ""
    isDefault: bool = False

    @field_validator("fullName")
    @classmethod
    def validate_full_name(cls, v: str) -> str:
        v = v.strip()
        if len(v) < 2 or len(v) > 100:
            raise ValueError("Full name must be between 2 and 100 characters")
        if not re.match(r"^[a-zA-Z\s]+$", v):
            raise ValueError("Full name must contain only letters and spaces")
        return v

    @field_validator("mobileNumber")
    @classmethod
    def validate_mobile_number(cls, v: str) -> str:
        v = v.strip()
        if not re.match(r"^\d{10,15}$", v):
            raise ValueError("Mobile number must be 10-15 digits")
        return v

    @field_validator("addressLine1")
    @classmethod
    def validate_address_line1(cls, v: str) -> str:
        v = v.strip()
        if len(v) < 5 or len(v) > 200:
            raise ValueError("Address line 1 must be between 5 and 200 characters")
        return v

    @field_validator("addressLine2")
    @classmethod
    def validate_address_line2(cls, v: str) -> str:
        if len(v) > 200:
            raise ValueError("Address line 2 must be at most 200 characters")
        return v

    @field_validator("city")
    @classmethod
    def validate_city(cls, v: str) -> str:
        v = v.strip()
        if len(v) < 2 or len(v) > 100:
            raise ValueError("City must be between 2 and 100 characters")
        return v

    @field_validator("state")
    @classmethod
    def validate_state(cls, v: str) -> str:
        v = v.strip()
        if len(v) < 2 or len(v) > 100:
            raise ValueError("State must be between 2 and 100 characters")
        return v

    @field_validator("postalCode")
    @classmethod
    def validate_postal_code(cls, v: str) -> str:
        v = v.strip()
        if len(v) < 3 or len(v) > 10:
            raise ValueError("Postal code must be between 3 and 10 characters")
        if not re.match(r"^[a-zA-Z0-9]+$", v):
            raise ValueError("Postal code must be alphanumeric")
        return v

    @field_validator("country")
    @classmethod
    def validate_country(cls, v: str) -> str:
        v = v.strip()
        if v not in ALLOWED_COUNTRIES:
            raise ValueError(f"Country must be one of: {', '.join(ALLOWED_COUNTRIES)}")
        return v

    @field_validator("landmark")
    @classmethod
    def validate_landmark(cls, v: str) -> str:
        if len(v) > 100:
            raise ValueError("Landmark must be at most 100 characters")
        return v


class AddressUpdate(BaseModel):
    fullName: str | None = None
    mobileNumber: str | None = None
    addressLine1: str | None = None
    addressLine2: str | None = None
    city: str | None = None
    state: str | None = None
    postalCode: str | None = None
    country: str | None = None
    landmark: str | None = None
    isDefault: bool | None = None

    @field_validator("fullName")
    @classmethod
    def validate_full_name(cls, v: str | None) -> str | None:
        if v is None:
            return v
        v = v.strip()
        if len(v) < 2 or len(v) > 100:
            raise ValueError("Full name must be between 2 and 100 characters")
        if not re.match(r"^[a-zA-Z\s]+$", v):
            raise ValueError("Full name must contain only letters and spaces")
        return v

    @field_validator("mobileNumber")
    @classmethod
    def validate_mobile_number(cls, v: str | None) -> str | None:
        if v is None:
            return v
        v = v.strip()
        if not re.match(r"^\d{10,15}$", v):
            raise ValueError("Mobile number must be 10-15 digits")
        return v

    @field_validator("addressLine1")
    @classmethod
    def validate_address_line1(cls, v: str | None) -> str | None:
        if v is None:
            return v
        v = v.strip()
        if len(v) < 5 or len(v) > 200:
            raise ValueError("Address line 1 must be between 5 and 200 characters")
        return v

    @field_validator("addressLine2")
    @classmethod
    def validate_address_line2(cls, v: str | None) -> str | None:
        if v is None:
            return v
        if len(v) > 200:
            raise ValueError("Address line 2 must be at most 200 characters")
        return v

    @field_validator("city")
    @classmethod
    def validate_city(cls, v: str | None) -> str | None:
        if v is None:
            return v
        v = v.strip()
        if len(v) < 2 or len(v) > 100:
            raise ValueError("City must be between 2 and 100 characters")
        return v

    @field_validator("state")
    @classmethod
    def validate_state(cls, v: str | None) -> str | None:
        if v is None:
            return v
        v = v.strip()
        if len(v) < 2 or len(v) > 100:
            raise ValueError("State must be between 2 and 100 characters")
        return v

    @field_validator("postalCode")
    @classmethod
    def validate_postal_code(cls, v: str | None) -> str | None:
        if v is None:
            return v
        v = v.strip()
        if len(v) < 3 or len(v) > 10:
            raise ValueError("Postal code must be between 3 and 10 characters")
        if not re.match(r"^[a-zA-Z0-9]+$", v):
            raise ValueError("Postal code must be alphanumeric")
        return v

    @field_validator("country")
    @classmethod
    def validate_country(cls, v: str | None) -> str | None:
        if v is None:
            return v
        v = v.strip()
        if v not in ALLOWED_COUNTRIES:
            raise ValueError(f"Country must be one of: {', '.join(ALLOWED_COUNTRIES)}")
        return v

    @field_validator("landmark")
    @classmethod
    def validate_landmark(cls, v: str | None) -> str | None:
        if v is None:
            return v
        if len(v) > 100:
            raise ValueError("Landmark must be at most 100 characters")
        return v


def _utc_now() -> str:
    return datetime.now(timezone.utc).isoformat()


def _user_addresses(store: dict[str, Any], user_id: str) -> list[dict[str, Any]]:
    return [addr for addr in store["addresses"] if addr["user"] == user_id]


@router.get("")
def list_addresses(user_info: dict[str, Any] = Depends(current_user)) -> list[dict[str, Any]]:
    store = load_store()
    return _user_addresses(store, user_info["_id"])


@router.post("")
def create_address(
    payload: AddressCreate,
    user_info: dict[str, Any] = Depends(current_user),
) -> dict[str, Any]:
    store = load_store()
    user_addrs = _user_addresses(store, user_info["_id"])

    if len(user_addrs) >= MAX_ADDRESSES:
        raise HTTPException(status_code=400, detail="Maximum address limit (10) reached")

    # Auto-set as default if this is the first address
    is_default = payload.isDefault or len(user_addrs) == 0

    # If setting as default, unset previous default
    if is_default:
        for addr in store["addresses"]:
            if addr["user"] == user_info["_id"] and addr.get("isDefault"):
                addr["isDefault"] = False

    address = {
        "_id": f"addr_{uuid4().hex}",
        "user": user_info["_id"],
        "fullName": payload.fullName,
        "mobileNumber": payload.mobileNumber,
        "addressLine1": payload.addressLine1,
        "addressLine2": payload.addressLine2,
        "city": payload.city,
        "state": payload.state,
        "postalCode": payload.postalCode,
        "country": payload.country,
        "landmark": payload.landmark,
        "isDefault": is_default,
        "createdAt": _utc_now(),
        "updatedAt": _utc_now(),
    }

    store["addresses"].append(address)
    save_store(store)
    return {"message": "Address created.", "address": address}


@router.put("/{address_id}")
def update_address(
    address_id: str,
    payload: AddressUpdate,
    user_info: dict[str, Any] = Depends(current_user),
) -> dict[str, Any]:
    store = load_store()
    address = next(
        (
            addr
            for addr in store["addresses"]
            if addr["_id"] == address_id and addr["user"] == user_info["_id"]
        ),
        None,
    )
    if not address:
        raise HTTPException(status_code=404, detail="Address not found")

    update_data = payload.model_dump(exclude_none=True)

    # If setting as default, unset previous default
    if update_data.get("isDefault"):
        for addr in store["addresses"]:
            if addr["user"] == user_info["_id"] and addr.get("isDefault"):
                addr["isDefault"] = False

    for key, value in update_data.items():
        address[key] = value

    address["updatedAt"] = _utc_now()
    save_store(store)
    return {"message": "Address updated.", "address": address}


@router.delete("/{address_id}")
def delete_address(
    address_id: str,
    user_info: dict[str, Any] = Depends(current_user),
) -> dict[str, Any]:
    store = load_store()
    address = next(
        (
            addr
            for addr in store["addresses"]
            if addr["_id"] == address_id and addr["user"] == user_info["_id"]
        ),
        None,
    )
    if not address:
        raise HTTPException(status_code=404, detail="Address not found")

    user_addrs = _user_addresses(store, user_info["_id"])
    if len(user_addrs) <= 1:
        raise HTTPException(status_code=400, detail="Cannot delete last remaining address")

    was_default = address.get("isDefault", False)
    store["addresses"].remove(address)

    # If deleted address was default, assign default to most recently created remaining
    if was_default:
        remaining = _user_addresses(store, user_info["_id"])
        if remaining:
            # Sort by createdAt descending to get most recently created
            remaining.sort(key=lambda a: a.get("createdAt", ""), reverse=True)
            remaining[0]["isDefault"] = True

    save_store(store)
    return {"message": "Address deleted."}


@router.put("/{address_id}/default")
def set_default_address(
    address_id: str,
    user_info: dict[str, Any] = Depends(current_user),
) -> dict[str, Any]:
    store = load_store()
    address = next(
        (
            addr
            for addr in store["addresses"]
            if addr["_id"] == address_id and addr["user"] == user_info["_id"]
        ),
        None,
    )
    if not address:
        raise HTTPException(status_code=404, detail="Address not found")

    # Unset previous default
    for addr in store["addresses"]:
        if addr["user"] == user_info["_id"] and addr.get("isDefault"):
            addr["isDefault"] = False

    # Set new default
    address["isDefault"] = True
    address["updatedAt"] = _utc_now()
    save_store(store)
    return {"message": "Default address updated.", "address": address}
