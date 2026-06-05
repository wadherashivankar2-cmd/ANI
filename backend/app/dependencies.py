"""
──────────────────────────────────────────────
FastAPI Dependencies
──────────────────────────────────────────────
Reusable dependencies for route injection.
Includes both required and optional auth.
"""

from typing import Optional
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
from app.database.connection import get_db
from app.database.models import User
from app.auth.jwt_handler import verify_access_token

# ─── Security Scheme ─────────────────────────
# HTTPBearer extracts "Bearer <token>" from the Authorization header
security = HTTPBearer()
optional_security = HTTPBearer(auto_error=False)


async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db),
) -> User:
    """
    REQUIRED auth dependency.
    Use this on routes that need a logged-in user.
    Raises 401 if the token is missing or invalid.

    Usage:
        @router.get("/profile")
        def profile(user: User = Depends(get_current_user)):
            return user
    """
    token = credentials.credentials
    print(f"DEBUG: get_current_user got token = {token[:20]}...")
    payload = verify_access_token(token)

    if payload is None:
        print("DEBUG: get_current_user payload is None!")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
            headers={"WWW-Authenticate": "Bearer"},
        )

    # Check if this is a guest token
    if payload.get("is_guest") or payload.get("role") == "guest":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Guest users cannot access this resource",
        )

    # Extract user ID from the token payload
    user_id_raw = payload.get("sub")
    print(f"DEBUG: get_current_user sub (user_id_raw) = {user_id_raw}")
    if user_id_raw is None:
        print("DEBUG: get_current_user user_id is None!")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token payload",
        )

    try:
        user_id = int(user_id_raw)
    except ValueError:
        print(f"DEBUG: get_current_user user_id_raw could not be cast to int: {user_id_raw}")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token payload format",
        )

    # Fetch the user from the database
    user = db.query(User).filter(User.id == user_id).first()
    print(f"DEBUG: get_current_user fetched user = {user}")
    if user is None:
        print("DEBUG: get_current_user user not found in DB!")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found",
        )

    return user


async def get_optional_user(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(optional_security),
    db: Session = Depends(get_db),
) -> Optional[User]:
    """
    OPTIONAL auth dependency.
    Use this on routes that work for both guests and logged-in users.
    Returns None if no valid token is provided (does NOT raise 401).

    Usage:
        @router.get("/feed")
        def feed(user: Optional[User] = Depends(get_optional_user)):
            if user:
                return "personalised feed"
            return "generic feed"
    """
    if credentials is None:
        return None

    token = credentials.credentials
    payload = verify_access_token(token)

    if payload is None:
        return None

    # Check if this is a guest token
    if payload.get("is_guest") or payload.get("role") == "guest":
        return None

    user_id_raw = payload.get("sub")
    if user_id_raw is None:
        return None

    try:
        user_id = int(user_id_raw)
    except (ValueError, TypeError):
        return None

    user = db.query(User).filter(User.id == user_id).first()
    return user
