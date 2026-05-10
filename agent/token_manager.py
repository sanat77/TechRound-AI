"""Manages Cognito client credentials token for service-to-service auth."""

import base64
import os
import time

import httpx

COGNITO_DOMAIN = os.environ["COGNITO_DOMAIN"]
COGNITO_CLIENT_ID = os.environ["COGNITO_CLIENT_ID"]
COGNITO_CLIENT_SECRET = os.environ["COGNITO_CLIENT_SECRET"]
COGNITO_SCOPE = os.environ["COGNITO_SCOPE"]

_cached_token: str = ""
_expires_at: float = 0


async def get_token() -> str:
    """Return a valid access token, refreshing if expired."""
    global _cached_token, _expires_at
    if _cached_token and time.time() < _expires_at:
        return _cached_token

    credentials = base64.b64encode(
        f"{COGNITO_CLIENT_ID}:{COGNITO_CLIENT_SECRET}".encode()
    ).decode()

    async with httpx.AsyncClient() as client:
        res = await client.post(
            f"{COGNITO_DOMAIN}/oauth2/token",
            headers={
                "Content-Type": "application/x-www-form-urlencoded",
                "Authorization": f"Basic {credentials}",
            },
            data={
                "grant_type": "client_credentials",
                "scope": COGNITO_SCOPE,
            },
        )
        res.raise_for_status()
        data = res.json()

    _cached_token = data["access_token"]
    _expires_at = time.time() + data["expires_in"] - 60  # refresh 60s before expiry
    return _cached_token
