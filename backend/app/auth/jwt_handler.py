"""
──────────────────────────────────────────────
JWT & Refresh-Token Handler
──────────────────────────────────────────────
Creates and verifies JSON Web Tokens (short-lived)
and signed JWT refresh tokens (long-lived) for a
dual-token authentication system.
"""

import hashlib
import secrets
from datetime import datetime, timedelta, timezone
from typing import Optional

from jose import JWTError, jwt
from app.config import get_settings

settings = get_settings()


def generate_otp() -> str:
    """
    Generate a secure, random 6-digit numeric string.
    """
    return "".join(secrets.choice("0123456789") for _ in range(6))


# ═══════════════════════════════════════════════
#  GENERIC TOKEN VERIFICATION
# ═══════════════════════════════════════════════

def verify_token(token: str, expected_type: str) -> Optional[dict]:
    """
    Decode and verify a JWT token, strictly validating its signature and 'type' claim.

    Args:
        token: The JWT string to verify
        expected_type: The expected value of the 'type' claim ('access' or 'refresh')

    Returns:
        Decoded payload dict if valid and type matches, None otherwise
    """
    try:
        print(f"DEBUG: Decoding token = {token[:20]}... (expected type: {expected_type})")
        payload = jwt.decode(
            token,
            settings.JWT_SECRET_KEY,
            algorithms=[settings.JWT_ALGORITHM],
        )
        # Strict validation of the type claim
        if payload.get("type") != expected_type:
            print(f"DEBUG: Token type mismatch. Expected '{expected_type}', got '{payload.get('type')}'")
            return None
        print(f"DEBUG: Token decoded successfully: {payload}")
        return payload
    except JWTError as e:
        print(f"DEBUG: JWT decoding failed. Error: {e}")
        return None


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

    # Set expiration time (short-lived, default 15 minutes)
    expire = datetime.now(timezone.utc) + (
        expires_delta
        or timedelta(minutes=settings.JWT_ACCESS_TOKEN_EXPIRE_MINUTES)
    )
    to_encode.update({
        "exp": expire,
        "type": "access"
    })

    # Sign and return the token
    encoded_jwt = jwt.encode(
        to_encode,
        settings.JWT_SECRET_KEY,
        algorithm=settings.JWT_ALGORITHM,
    )
    return encoded_jwt


def create_guest_token(data: dict) -> str:
    """
    Generate a secure JWT guest access token.
    Expiration time is exactly 7 days.
    """
    to_encode = data.copy()

    # Expiry exactly 7 days
    expire = datetime.now(timezone.utc) + timedelta(days=7)
    to_encode.update({
        "exp": expire,
        "type": "access",
        "role": "guest",
        "is_guest": True
    })

    encoded_jwt = jwt.encode(
        to_encode,
        settings.JWT_SECRET_KEY,
        algorithm=settings.JWT_ALGORITHM,
    )
    return encoded_jwt


def verify_access_token(token: str) -> Optional[dict]:
    """
    Decode and verify a JWT access token.

    Args:
        token: The JWT string to verify

    Returns:
        Decoded payload dict if valid, None otherwise
    """
    return verify_token(token, "access")


# ═══════════════════════════════════════════════
#  REFRESH TOKEN  (long-lived JWT — 30 days)
# ═══════════════════════════════════════════════

def create_refresh_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    """
    Generate a signed JWT refresh token.

    Args:
        data: Payload to encode (e.g. {"sub": user_id})
        expires_delta: Custom expiration time (defaults to config value)

    Returns:
        Encoded JWT string
    """
    to_encode = data.copy()

    # Set expiration time (long-lived, default 30 days)
    expire = datetime.now(timezone.utc) + (
        expires_delta
        or timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS)
    )
    to_encode.update({
        "exp": expire,
        "type": "refresh"
    })

    # Sign and return the token
    encoded_jwt = jwt.encode(
        to_encode,
        settings.JWT_SECRET_KEY,
        algorithm=settings.JWT_ALGORITHM,
    )
    return encoded_jwt


def verify_refresh_token(token: str) -> Optional[dict]:
    """
    Decode and verify a JWT refresh token.

    Args:
        token: The JWT string to verify

    Returns:
        Decoded payload dict if valid, None otherwise
    """
    return verify_token(token, "refresh")


def hash_refresh_token(token: str) -> str:
    """
    Hash a refresh token using SHA-256.

    This hash is what gets stored in the ``refresh_tokens`` table.
    During validation the incoming token is hashed again and compared
    against the stored value.

    Args:
        token: The refresh token string

    Returns:
        Hex-encoded SHA-256 digest
    """
    return hashlib.sha256(token.encode("utf-8")).hexdigest()
