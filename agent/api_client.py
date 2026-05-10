"""Client for the TechRound API (called over Render private network)."""

import logging
import os
from typing import Any

import httpx

from token_manager import get_token

logger = logging.getLogger("techround-agent")

_client = httpx.AsyncClient(base_url=os.environ["API_BASE_URL"])


async def _auth_headers(user_id: str) -> dict[str, str]:
    token = await get_token()
    return {"Authorization": f"Bearer {token}", "x-user-id": user_id}


async def get_history(session_id: str, user_id: str) -> list[dict[str, Any]]:
    """Load conversation history for a session."""
    headers = await _auth_headers(user_id)
    res = await _client.get(f"/api/v1/sessions/{session_id}/history", headers=headers)
    if res.status_code != 200:
        logger.warning("Failed to load history: %s", res.status_code)
        return []
    return res.json().get("data", {}).get("messages", [])


async def post_history(session_id: str, user_id: str, messages: list[dict[str, str]]) -> None:
    """Save conversation history snapshot."""
    headers = await _auth_headers(user_id)
    res = await _client.post(
        f"/api/v1/sessions/{session_id}/history",
        json={"messages": messages},
        headers=headers,
    )
    if res.status_code != 200:
        logger.warning("Failed to save history: %s", res.status_code)
