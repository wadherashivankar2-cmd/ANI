import os
from typing import Optional
from datetime import datetime, timezone

from fastapi import APIRouter, Cookie, Depends, Response, status, HTTPException
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.database.models import User, RefreshToken
from app.schemas.user_schemas import (
    UserCreate,
    UserLogin,
    UserResponse,
    TokenResponse,
    GoogleAuthRequest,
    RefreshRequest,
    MessageResponse,
)
from app.dependencies import get_current_user, get_optional_user

# ─── Import our new service ──────────────────
from app.services import auth_service
from app.auth.jwt_handler import (
    create_access_token,
    create_refresh_token,
    verify_refresh_token,
    hash_refresh_token,
    create_guest_token
)
from app.auth.google_oauth import verify_google_token

router = APIRouter(prefix="/auth", tags=["Authentication"])

REFRESH_COOKIE_MAX_AGE = 30 * 24 * 60 * 60

def _set_refresh_cookie(response: Response, raw_token: str) -> None:
    """Sets the secure cookie on the outgoing response."""
    is_production = os.getenv("ENVIRONMENT") == "production"
    response.set_cookie(
        key="refresh_token",
        value=raw_token,
        httponly=True,
        samesite="none" if is_production else "lax", 
        secure=is_production, 
        max_age=REFRESH_COOKIE_MAX_AGE,
    )

def _complete_login(user: User, db: Session, response: Response) -> TokenResponse:
    """Helper to finalize login, set cookies, and return the payload."""
    access_token, raw_refresh = auth_service.create_user_tokens(user, db)
    _set_refresh_cookie(response, raw_refresh)
    return TokenResponse(
        access_token=access_token,
        refresh_token=raw_refresh,
        user=UserResponse.model_validate(user),
    )

@router.post("/signup", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
def signup(user_data: UserCreate, response: Response, db: Session = Depends(get_db)):
    new_user = auth_service.register_user(db, user_data)
    return _complete_login(new_user, db, response)

@router.post("/login", response_model=TokenResponse)
def login(credentials: UserLogin, response: Response, db: Session = Depends(get_db)):
    user = auth_service.authenticate_user(db, credentials)
    return _complete_login(user, db, response)

@router.post("/google", response_model=TokenResponse)
async def google_auth(request: GoogleAuthRequest, response: Response, db: Session = Depends(get_db)):
    user = await auth_service.authenticate_google_user(db, request.token)
    return _complete_login(user, db, response)

@router.post("/refresh")
def refresh(
    response: Response,
    request_data: Optional[RefreshRequest] = None,
    refresh_token_cookie: Optional[str] = Cookie(default=None, alias="refresh_token"),
    db: Session = Depends(get_db)
):
    token = None
    if request_data and request_data.refresh_token:
        token = request_data.refresh_token
    elif refresh_token_cookie:
        token = refresh_token_cookie

    if not token:
        from fastapi import HTTPException
        raise HTTPException(status_code=401, detail="Refresh token missing")

    access_token = auth_service.process_refresh_token(db, token)
    return {"access_token": access_token, "token_type": "bearer"}

@router.post("/guest")
def guest_login():
    """Endpoint to explore as guest, returning a 7-day token."""
    payload = {"sub": "guest"}
    token = create_guest_token(payload)
    return {
        "access_token": token,
        "token_type": "bearer",
        "is_guest": True
    }

@router.get("/me", response_model=UserResponse)

def get_me(current_user: User = Depends(get_current_user)):
    return UserResponse.model_validate(current_user)

@router.post("/logout", response_model=MessageResponse)
def logout(response: Response, db: Session = Depends(get_db), current_user: User = Depends(get_current_user), refresh_token: Optional[str] = Cookie(default=None)):
    auth_service.revoke_refresh_token(db, current_user, refresh_token)
    response.delete_cookie("refresh_token")
    return MessageResponse(message="Successfully logged out")

@router.get("/status")
def auth_status(user: Optional[User] = Depends(get_optional_user)):
    if user:
        return {"authenticated": True, "user": UserResponse.model_validate(user)}
    return {"authenticated": False, "user": None}