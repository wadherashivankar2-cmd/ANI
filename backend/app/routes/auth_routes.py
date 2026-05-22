"""
──────────────────────────────────────────────
Authentication Routes  (Dual-Token Architecture)
──────────────────────────────────────────────
All endpoints related to user authentication:
  POST /auth/signup    – Register a new user
  POST /auth/login     – Login with email & password
  POST /auth/google    – Login/Register with Google
  POST /auth/refresh   – Rotate access token via refresh cookie
  GET  /auth/me        – Get current user profile
  POST /auth/logout    – Revoke refresh token & clear cookie
  GET  /auth/status    – Check auth status (guests allowed)
""" 
import os
from datetime import datetime, timezone
from typing import Optional

from fastapi import APIRouter, Cookie, Depends, HTTPException, Response, status
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.database.models import RefreshToken, User
from app.auth.jwt_handler import (
    create_access_token,
    create_refresh_token,
    hash_refresh_token,
)
from app.auth.password import hash_password, verify_password
from app.auth.google_oauth import verify_google_token
from app.schemas.user_schemas import (
    UserCreate,
    UserLogin,
    UserResponse,
    TokenResponse,
    GoogleAuthRequest,
    MessageResponse,
)
from app.dependencies import get_current_user, get_optional_user

# ─── Router ──────────────────────────────────
router = APIRouter(prefix="/auth", tags=["Authentication"])

# ─── Cookie Settings ─────────────────────────
# 30 days in seconds
REFRESH_COOKIE_MAX_AGE = 30 * 24 * 60 * 60


# ─── Helpers ─────────────────────────────────

def _set_refresh_cookie(response: Response, raw_token: str) -> None:
    """Set the refresh-token cookie on the outgoing response."""
    
    # Check if we are running in production or locally
    is_production = os.getenv("ENVIRONMENT") == "production"

    response.set_cookie(
        key="refresh_token",
        value=raw_token,
        httponly=True,
        samesite="none" if is_production else "lax", 
        secure=is_production, 
        max_age=REFRESH_COOKIE_MAX_AGE,
    )

def _issue_tokens(
    user: User,
    db: Session,
    response: Response,
) -> TokenResponse:
    """
    Central helper used by signup, login, and Google-auth endpoints.

    1. Creates a short-lived JWT access token (15 min).
    2. Creates a long-lived opaque refresh token (30 days).
    3. Hashes the refresh token and persists it in the DB.
    4. Sets the refresh token as an HTTP-only cookie.
    5. Returns the access token + user data in the JSON body.
    """
    # ── Access token (JWT – 15 min) ──────────
    access_token = create_access_token(data={"sub": user.id})

    # ── Refresh token (opaque – 30 days) ─────
    raw_refresh, expires_at = create_refresh_token()

    # Persist the hashed refresh token
    db_token = RefreshToken(
        user_id=user.id,
        token_hash=hash_refresh_token(raw_refresh),
        expires_at=expires_at,
    )
    db.add(db_token)
    db.commit()

    # Set the raw refresh token in a secure cookie
    _set_refresh_cookie(response, raw_refresh)

    return TokenResponse(
        access_token=access_token,
        user=UserResponse.model_validate(user),
    )


# ═══════════════════════════════════════════════
#  SIGN UP
# ═══════════════════════════════════════════════

@router.post(
    "/signup",
    response_model=TokenResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Register a new user",
)
def signup(
    user_data: UserCreate,
    response: Response,
    db: Session = Depends(get_db),
):
    """
    Create a new user account with email and password.

    Steps:
    1. Check if email or username already exists
    2. Hash the password
    3. Create the user record
    4. Issue dual tokens (access JWT + refresh cookie)
    """

    # Check for existing email
    existing_email = db.query(User).filter(User.email == user_data.email).first()
    if existing_email:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists",
        )

    # Check for existing username
    existing_username = db.query(User).filter(User.username == user_data.username).first()
    if existing_username:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="This username is already taken",
        )

    # Create the new user
    new_user = User(
        username=user_data.username,
        email=user_data.email,
        hashed_password=hash_password(user_data.password),
        google_account=False,
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)  # Reload to get the auto-generated id & created_at



    return _issue_tokens(new_user, db, response)


# ═══════════════════════════════════════════════
#  LOGIN
# ═══════════════════════════════════════════════

@router.post(
    "/login",
    response_model=TokenResponse,
    summary="Login with email & password",
)
def login(
    credentials: UserLogin,
    response: Response,
    db: Session = Depends(get_db),
):
    """
    Authenticate a user with their email and password.

    Steps:
    1. Find the user by email
    2. Verify the password hash
    3. Issue dual tokens (access JWT + refresh cookie)
    """

    # Find user by email
    user = db.query(User).filter(User.email == credentials.email).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )

    # Google-only accounts can't login with password
    if user.google_account and not user.hashed_password:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="This account uses Google sign-in. Please use 'Continue with Google'.",
        )

    # Verify password
    if not verify_password(credentials.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )

    return _issue_tokens(user, db, response)


# ═══════════════════════════════════════════════
#  GOOGLE OAUTH
# ═══════════════════════════════════════════════

@router.post(
    "/google",
    response_model=TokenResponse,
    summary="Login or register with Google",
)
async def google_auth(
    request: GoogleAuthRequest,
    response: Response,
    db: Session = Depends(get_db),
):
    """
    Authenticate with a Google ID token.

    Flow:
    1. Verify the Google token with Google's API
    2. If user exists → log them in
    3. If user is new → create an account automatically
    4. Issue dual tokens (access JWT + refresh cookie)
    """

    # Verify the Google token
    google_data = await verify_google_token(request.token)
    if not google_data:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid Google token",
        )

    email = google_data["email"]
    name = google_data["name"]
    picture = google_data.get("picture")

    # Check if user already exists
    user = db.query(User).filter(User.email == email).first()

    if user:
        # Existing user — update their profile picture if they have a new one
        if picture and user.profile_picture != picture:
            user.profile_picture = picture
            db.commit()
            db.refresh(user)
    else:
        # New user — create account from Google data
        # Generate a unique username from the email prefix
        base_username = email.split("@")[0]
        username = base_username
        counter = 1
        while db.query(User).filter(User.username == username).first():
            username = f"{base_username}{counter}"
            counter += 1

        user = User(
            username=username,
            email=email,
            hashed_password=None,  # No password for Google accounts
            profile_picture=picture,
            google_account=True,
        )
        db.add(user)
        db.commit()
        db.refresh(user)

    return _issue_tokens(user, db, response)


# ═══════════════════════════════════════════════
#  REFRESH ACCESS TOKEN
# ═══════════════════════════════════════════════

@router.post(
    "/refresh",
    summary="Get a new access token using your refresh cookie",
)
def refresh(
    response: Response,
    db: Session = Depends(get_db),
    refresh_token: Optional[str] = Cookie(default=None),
):
    """
    Rotate the access token using the refresh token stored in cookies.

    Steps:
    1. Read the ``refresh_token`` cookie
    2. Hash it and look it up in the database
    3. Validate it is not expired and not revoked
    4. Issue a fresh 15-minute access token
    """

    if not refresh_token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Refresh token missing",
        )

    # Hash the incoming token and look it up
    token_hash = hash_refresh_token(refresh_token)
    db_token = (
        db.query(RefreshToken)
        .filter(RefreshToken.token_hash == token_hash)
        .first()
    )

    if not db_token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid refresh token",
        )

    # Check revocation
    if db_token.is_revoked:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Refresh token has been revoked",
        )

    # Check expiry
    if db_token.expires_at < datetime.now(timezone.utc):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Refresh token has expired",
        )

    # All good — issue a fresh access token
    access_token = create_access_token(data={"sub": db_token.user_id})

    return {
        "access_token": access_token,
        "token_type": "bearer",
    }


# ═══════════════════════════════════════════════
#  GET CURRENT USER (Protected)
# ═══════════════════════════════════════════════

@router.get(
    "/me",
    response_model=UserResponse,
    summary="Get current user profile",
)
def get_me(current_user: User = Depends(get_current_user)):
    """
    Returns the profile of the currently authenticated user.
    Requires a valid JWT token in the Authorization header.
    """
    return UserResponse.model_validate(current_user)


# ═══════════════════════════════════════════════
#  LOGOUT
# ═══════════════════════════════════════════════

@router.post(
    "/logout",
    response_model=MessageResponse,
    summary="Logout and revoke refresh token",
)
def logout(
    response: Response,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    refresh_token: Optional[str] = Cookie(default=None),
):
    """
    Logout the current user.

    Steps:
    1. If a refresh token cookie is present, mark it as revoked in the DB
    2. Clear the refresh-token cookie from the browser
    """

    if refresh_token:
        token_hash = hash_refresh_token(refresh_token)
        db_token = (
            db.query(RefreshToken)
            .filter(
                RefreshToken.token_hash == token_hash,
                RefreshToken.user_id == current_user.id,
            )
            .first()
        )
        if db_token and not db_token.is_revoked:
            db_token.is_revoked = True
            db.commit()

    # Always clear the cookie regardless
    response.delete_cookie("refresh_token")

    return MessageResponse(message="Successfully logged out")


# ═══════════════════════════════════════════════
#  OPTIONAL AUTH EXAMPLE
# ═══════════════════════════════════════════════

@router.get(
    "/status",
    summary="Check auth status (works for guests too)",
)
def auth_status(user: Optional[User] = Depends(get_optional_user)):
    """
    Example of an endpoint with optional authentication.
    Returns different responses based on whether the user is logged in.
    """
    if user:
        return {
            "authenticated": True,
            "user": UserResponse.model_validate(user),
        }
    return {
        "authenticated": False,
        "user": None,
    }
