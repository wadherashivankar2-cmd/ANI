import os
from typing import Optional

from fastapi import APIRouter, Cookie, Depends, Response, status
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.database.models import User
from app.schemas.user_schemas import (
    UserCreate,
    UserLogin,
    UserResponse,
    TokenResponse,
    GoogleAuthRequest,
    MessageResponse,
)
from app.dependencies import get_current_user, get_optional_user

# ─── Import our new service ──────────────────
from app.services import auth_service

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
def refresh(response: Response, db: Session = Depends(get_db), refresh_token: Optional[str] = Cookie(default=None)):
    access_token = auth_service.process_refresh_token(db, refresh_token)
    return {"access_token": access_token, "token_type": "bearer"}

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