"""
──────────────────────────────────────────────
Authentication Routes
──────────────────────────────────────────────
All endpoints related to user authentication:
  POST /auth/signup    – Register a new user
  POST /auth/login     – Login with email & password
  POST /auth/google    – Login/Register with Google
  GET  /auth/me        – Get current user profile
  POST /auth/logout    – Logout (client-side token removal)
"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import Optional

from app.database.connection import get_db
from app.database.models import User
from app.auth.jwt_handler import create_access_token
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


# ═══════════════════════════════════════════════
#  SIGN UP
# ═══════════════════════════════════════════════

@router.post(
    "/signup",
    response_model=TokenResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Register a new user",
)
def signup(user_data: UserCreate, db: Session = Depends(get_db)):
    """
    Create a new user account with email and password.

    Steps:
    1. Check if email or username already exists
    2. Hash the password
    3. Create the user record
    4. Generate and return a JWT token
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

    # Generate JWT token with user ID as the subject
    access_token = create_access_token(data={"sub": new_user.id})

    return TokenResponse(
        access_token=access_token,
        user=UserResponse.model_validate(new_user),
    )


# ═══════════════════════════════════════════════
#  LOGIN
# ═══════════════════════════════════════════════

@router.post(
    "/login",
    response_model=TokenResponse,
    summary="Login with email & password",
)
def login(credentials: UserLogin, db: Session = Depends(get_db)):
    """
    Authenticate a user with their email and password.

    Steps:
    1. Find the user by email
    2. Verify the password hash
    3. Generate and return a JWT token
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

    # Generate JWT
    access_token = create_access_token(data={"sub": user.id})

    return TokenResponse(
        access_token=access_token,
        user=UserResponse.model_validate(user),
    )


# ═══════════════════════════════════════════════
#  GOOGLE OAUTH
# ═══════════════════════════════════════════════

@router.post(
    "/google",
    response_model=TokenResponse,
    summary="Login or register with Google",
)
async def google_auth(request: GoogleAuthRequest, db: Session = Depends(get_db)):
    """
    Authenticate with a Google ID token.

    Flow:
    1. Verify the Google token with Google's API
    2. If user exists → log them in
    3. If user is new → create an account automatically
    4. Return a JWT token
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

    # Generate JWT
    access_token = create_access_token(data={"sub": user.id})

    return TokenResponse(
        access_token=access_token,
        user=UserResponse.model_validate(user),
    )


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
    summary="Logout",
)
def logout(current_user: User = Depends(get_current_user)):
    """
    Logout endpoint.

    With JWT-based auth, the actual token invalidation happens
    on the client side by deleting the stored token.
    This endpoint exists for API completeness and can be
    extended later with token blacklisting if needed.
    """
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
