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
    payload = verify_access_token(token)

    if payload is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
            headers={"WWW-Authenticate": "Bearer"},
        )

    # Extract user ID from the token payload
    user_id: int = payload.get("sub")
    if user_id is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token payload",
        )

    # Fetch the user from the database
    user = db.query(User).filter(User.id == user_id).first()
    if user is None:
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

    user_id: int = payload.get("sub")
    if user_id is None:
        return None

    user = db.query(User).filter(User.id == user_id).first()
    return user
