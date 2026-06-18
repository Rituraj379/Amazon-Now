"""Minimal server-side PayPal REST client (sandbox by default).

Uses client_id + secret to obtain an access token and create/capture orders
server-to-server. This avoids the deprecated and flaky client-side
`actions.order.capture()` flow ("Window closed before response").
"""
import base64
import json
import os
import urllib.error
import urllib.request
from typing import Any


class PayPalError(Exception):
    """Raised when a PayPal REST call fails."""


def _base_url() -> str:
    # Sandbox by default. Set PAYPAL_API_BASE=https://api-m.paypal.com for live.
    return os.getenv("PAYPAL_API_BASE", "https://api-m.sandbox.paypal.com")


def _post(path: str, data: bytes, headers: dict[str, str]) -> dict[str, Any]:
    req = urllib.request.Request(
        f"{_base_url()}{path}", data=data, headers=headers, method="POST"
    )
    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            raw = resp.read()
            return json.loads(raw) if raw else {}
    except urllib.error.HTTPError as exc:
        detail = exc.read().decode("utf-8", "replace")
        raise PayPalError(f"PayPal {path} failed ({exc.code}): {detail}") from exc
    except urllib.error.URLError as exc:
        raise PayPalError(f"Could not reach PayPal: {exc}") from exc


def _get_access_token() -> str:
    client_id = os.getenv("PAYPAL_CLIENT_ID", "")
    secret = os.getenv("PAYPAL_SECRET", "")
    if not client_id or not secret:
        raise PayPalError(
            "PAYPAL_CLIENT_ID and PAYPAL_SECRET must both be set in the environment."
        )
    creds = base64.b64encode(f"{client_id}:{secret}".encode()).decode("ascii")
    body = _post(
        "/v1/oauth2/token",
        data=b"grant_type=client_credentials",
        headers={
            "Authorization": f"Basic {creds}",
            "Content-Type": "application/x-www-form-urlencoded",
        },
    )
    token = body.get("access_token")
    if not token:
        raise PayPalError("PayPal did not return an access token.")
    return token


def create_order(value: str, currency_code: str = "USD") -> dict[str, Any]:
    token = _get_access_token()
    payload = json.dumps(
        {
            "intent": "CAPTURE",
            "purchase_units": [
                {"amount": {"currency_code": currency_code, "value": value}}
            ],
        }
    ).encode("utf-8")
    return _post(
        "/v2/checkout/orders",
        data=payload,
        headers={
            "Authorization": f"Bearer {token}",
            "Content-Type": "application/json",
        },
    )


def capture_order(paypal_order_id: str) -> dict[str, Any]:
    token = _get_access_token()
    return _post(
        f"/v2/checkout/orders/{paypal_order_id}/capture",
        data=b"",
        headers={
            "Authorization": f"Bearer {token}",
            "Content-Type": "application/json",
        },
    )
