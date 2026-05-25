"""
──────────────────────────────────────────────
Google OAuth Token Verification
──────────────────────────────────────────────
"""
from typing import Optional
import httpx

GOOGLE_TOKEN_INFO_URL = "https://oauth2.googleapis.com/tokeninfo"

# 🚨 THE FIX: The exact Client ID your React frontend is actually using
ACTUAL_CLIENT_ID = "701571050073-os7f1m7at5e3igssmcu53trpfckmf95p.apps.googleusercontent.com"

async def verify_google_token(id_token: str) -> Optional[dict]:
    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(
                GOOGLE_TOKEN_INFO_URL,
                params={"id_token": id_token},
            )

            if response.status_code != 200:
                print(f"🚨 Google API Error: {response.text}")
                return None

            token_data = response.json()

            # 🚨 Bypass settings entirely and check against the exact ID we know works
            if token_data.get("aud") != ACTUAL_CLIENT_ID:
                print(f"🚨 Mismatch! Expected: {ACTUAL_CLIENT_ID} | Got: {token_data.get('aud')}")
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