"""
──────────────────────────────────────────────
JWT & Refresh-Token Handler
──────────────────────────────────────────────
Creates and verifies JSON Web Tokens (short-lived)
and opaque refresh tokens (long-lived) for a
dual-token authentication system.
"""

import hashlib
import secrets
from datetime import datetime, timedelta, timezone
from typing import Optional

from jose import JWTError, jwt
from app.config import get_settings

settings = get_settings()


# ═══════════════════════════════════════════════
#  ACCESS TOKEN  (short-lived JWT — 15 minutes)
# ═══════════════════════════════════════════════

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    """
    Generate a signed JWT access token.

    Args:
        data: Payload to encode (e.g. {"sub": user_id})
        expires_delta: Custom expiration time (defaults to config value)

    Returns:
        Encoded JWT string
    """
    to_encode = data.copy()

    # Set expiration time
    expire = datetime.now(timezone.utc) + (
        expires_delta
        or timedelta(minutes=settings.JWT_ACCESS_TOKEN_EXPIRE_MINUTES)
    )
    to_encode.update({"exp": expire})

    # Sign and return the token
    encoded_jwt = jwt.encode(
        to_encode,
        settings.JWT_SECRET_KEY,
        algorithm=settings.JWT_ALGORITHM,
    )
    return encoded_jwt


def verify_access_token(token: str) -> Optional[dict]:
    """
    Decode and verify a JWT token.

    Args:
        token: The JWT string to verify

    Returns:
        Decoded payload dict if valid, None otherwise
    """
    try:
        print(f"DEBUG: Decoding token = {token[:20]}...")
        print(f"DEBUG: Secret Key used = {settings.JWT_SECRET_KEY[:10]}...")
        payload = jwt.decode(
            token,
            settings.JWT_SECRET_KEY,
            algorithms=[settings.JWT_ALGORITHM],
        )
        print(f"DEBUG: Token payload decoded successfully = {payload}")
        return payload
    except JWTError as e:
        print(f"DEBUG: JWT decoding failed. Error: {e}")
        return None


# ═══════════════════════════════════════════════
#  REFRESH TOKEN  (long-lived opaque string — 30 days)
# ═══════════════════════════════════════════════

def create_refresh_token() -> tuple[str, datetime]:
    """
    Generate a cryptographically secure, opaque refresh token.

    The raw token is returned to the client exactly once.
    Only its SHA-256 hash should be persisted in the database.

    Returns:
        A tuple of (raw_token, expires_at) where:
            - raw_token : 64-character URL-safe hex string
            - expires_at: timezone-aware UTC expiry timestamp
    """
    raw_token = secrets.token_hex(32)  # 256-bit random string
    expires_at = datetime.now(timezone.utc) + timedelta(
        days=settings.REFRESH_TOKEN_EXPIRE_DAYS
    )
    return raw_token, expires_at


def hash_refresh_token(token: str) -> str:
    """
    Hash a raw refresh token using SHA-256.

    This hash is what gets stored in the ``refresh_tokens`` table.
    During validation the incoming token is hashed again and compared
    against the stored value.

    Args:
        token: The raw refresh token string

    Returns:
        Hex-encoded SHA-256 digest
    """
    return hashlib.sha256(token.encode("utf-8")).hexdigest()
