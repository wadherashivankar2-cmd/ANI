"""
──────────────────────────────────────────────
Google OAuth Token Verification
──────────────────────────────────────────────
"""
from typing import Optional
import httpx
import os

from app.config import get_settings

GOOGLE_TOKEN_INFO_URL = "https://oauth2.googleapis.com/tokeninfo"


async def verify_google_token(id_token: str) -> Optional[dict]:
    try:
        settings = get_settings()
        client_id = os.getenv("GOOGLE_CLIENT_ID_APP") or settings.GOOGLE_CLIENT_ID_APP

        async with httpx.AsyncClient() as client:
            response = await client.get(
                GOOGLE_TOKEN_INFO_URL,
                params={"id_token": id_token},
            )

            if response.status_code != 200:
                print(f"🚨 Google API Error: {response.text}")
                return None

            token_data = response.json()

            if token_data.get("aud") != client_id:
                print(f"🚨 Mismatch! Expected: {client_id} | Got: {token_data.get('aud')}")
                return None

            print("✅ SUCCESS: Token verified by Google!")
            return {
                "email": token_data.get("email"),
                "name": token_data.get("name", ""),
                "picture": token_data.get("picture", ""),
                "google_id": token_data.get("sub"),
                "email_verified": token_data.get("email_verified", "false") == "true",
            }

    except Exception as e:
        print(f"🚨 Verification crashed: {e}")
        return None