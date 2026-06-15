import os
from typing import Optional
from datetime import datetime, timezone, timedelta

from fastapi import APIRouter, Cookie, Depends, Response, status, HTTPException, BackgroundTasks
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.database.models import User, OTP
from app.schemas.user_schemas import (
    UserCreate,
    UserLogin,
    UserResponse,
    TokenResponse,
    GoogleAuthRequest,
    RefreshRequest,
    MessageResponse,
    OTPRequest,
    OTPVerify,
)
from app.dependencies import get_current_user, get_optional_user

# ─── Import our new service ──────────────────
from app.services import auth_service
from app.auth.jwt_handler import (
    create_guest_token,
    generate_otp,
)
from app.services.email_service import send_otp_email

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
    email = user_data.email.lower().strip()
    otp_code = user_data.otp.strip()
    
    # Query the latest matching OTP record
    db_otp = (
        db.query(OTP)
        .filter(OTP.email == email, OTP.otp == otp_code)
        .order_by(OTP.created_at.desc())
        .first()
    )
    
    if not db_otp:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid verification code"
        )
        
    # Check if expired
    if db_otp.expires_at < datetime.now(timezone.utc):
        db.delete(db_otp)
        db.commit()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Verification code has expired"
        )
        
    # Delete OTP code so it can only be used once
    db.delete(db_otp)
    db.commit()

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


@router.post("/otp/request", response_model=MessageResponse)
def request_otp(
    payload: OTPRequest,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db)
):
    """
    Generates a 6-digit OTP, saves it in the database with a 5-minute expiration,
    and triggers the background task to email the OTP code to the user.
    """
    email = payload.email.lower().strip()
    otp_code = generate_otp()
    expires_at = datetime.now(timezone.utc) + timedelta(minutes=5)
    
    db_otp = OTP(email=email, otp=otp_code, expires_at=expires_at)
    db.add(db_otp)
    db.commit()
    
    # Fire the background task to send the email
    background_tasks.add_task(send_otp_email, email, otp_code)
    
    return MessageResponse(message="OTP sent successfully")


@router.post("/otp/verify", response_model=TokenResponse)
def verify_otp(
    payload: OTPVerify,
    response: Response,
    db: Session = Depends(get_db)
):
    """
    Verifies the OTP code for the given email.
    If valid, logs the user in (creating a new account if the email does not exist)
    and returns standard access and refresh tokens.
    """
    email = payload.email.lower().strip()
    otp_code = payload.otp.strip()
    
    # Query the latest matching OTP record
    db_otp = (
        db.query(OTP)
        .filter(OTP.email == email, OTP.otp == otp_code)
        .order_by(OTP.created_at.desc())
        .first()
    )
    
    if not db_otp:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid verification code"
        )
        
    # Check if expired
    if db_otp.expires_at < datetime.now(timezone.utc):
        db.delete(db_otp)
        db.commit()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Verification code has expired"
        )
        
    # Delete OTP code so it can only be used once
    db.delete(db_otp)
    db.commit()
    
    # Get or create user
    user = db.query(User).filter(User.email == email).first()
    if not user:
        # Generate username
        base_username = email.split("@")[0]
        # Keep username alphanumeric/simple
        base_username = "".join(c for c in base_username if c.isalnum() or c in ("_", "-"))
        if not base_username:
            base_username = "user"
            
        username = base_username
        counter = 1
        while db.query(User).filter(User.username == username).first():
            username = f"{base_username}{counter}"
            counter += 1
            
        user = User(
            username=username,
            email=email,
            hashed_password=None,
            google_account=False,
        )
        db.add(user)
        db.commit()
        db.refresh(user)
        
    # Complete login and return TokenResponse
    return _complete_login(user, db, response)