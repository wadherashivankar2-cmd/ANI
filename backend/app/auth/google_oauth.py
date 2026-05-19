"""
──────────────────────────────────────────────
Google OAuth Token Verification
──────────────────────────────────────────────
Verifies Google ID tokens received from the
frontend's "Continue with Google" flow.
"""

from typing import Optional
import httpx
from app.config import get_settings

settings = get_settings()

# Google's token-info endpoint
GOOGLE_TOKEN_INFO_URL = "https://oauth2.googleapis.com/tokeninfo"


async def verify_google_token(id_token: str) -> Optional[dict]:
    """
    Verify a Google ID token by calling Google's tokeninfo endpoint.

    This is the simplest and most reliable approach:
    1. Frontend uses Google Sign-In to get an id_token
    2. Frontend sends the id_token to our backend
    3. We verify it with Google's API

    Args:
        id_token: The Google ID token from the frontend

    Returns:
        Dict with user info (email, name, picture, sub) if valid,
        None if the token is invalid or expired.
    """
    try:
        async with httpx.AsyncClient() as client:
            # Ask Google to verify and decode the token
            response = await client.get(
                GOOGLE_TOKEN_INFO_URL,
                params={"id_token": id_token},
            )

            if response.status_code != 200:
                return None

            token_data = response.json()

            # Verify the token was issued for our app
            if token_data.get("aud") != settings.GOOGLE_CLIENT_ID:
                return None

            return {
                "email": token_data.get("email"),
                "name": token_data.get("name", ""),
                "picture": token_data.get("picture", ""),
                "google_id": token_data.get("sub"),
                "email_verified": token_data.get("email_verified", "false") == "true",
            }

    except Exception:
        return None
