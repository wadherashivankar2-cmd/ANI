from datetime import datetime, timezone
from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.database.models import RefreshToken, User
from app.auth.jwt_handler import create_access_token, create_refresh_token, verify_refresh_token, hash_refresh_token
from app.auth.password import hash_password, verify_password
from app.auth.google_oauth import verify_google_token
from app.schemas.user_schemas import UserCreate, UserLogin

def create_user_tokens(user: User, db: Session):
    """Generates the dual tokens and saves the refresh token to the database."""
    access_token = create_access_token(data={"sub": str(user.id)})
    raw_refresh = create_refresh_token(data={"sub": str(user.id)})
    
    # Extract expiration from the JWT refresh token
    payload = verify_refresh_token(raw_refresh)
    if not payload:
        raise HTTPException(status_code=500, detail="Token generation error")
    expires_at = datetime.fromtimestamp(payload["exp"], tz=timezone.utc)
    
    db_token = RefreshToken(
        user_id=user.id,
        token_hash=hash_refresh_token(raw_refresh),
        expires_at=expires_at,
    )
    db.add(db_token)
    db.commit()
    
    return access_token, raw_refresh

def register_user(db: Session, user_data: UserCreate) -> User:
    """Handles the business logic for creating a new user account."""
    if db.query(User).filter(User.email == user_data.email).first():
        raise HTTPException(status_code=409, detail="An account with this email already exists")
    
    if db.query(User).filter(User.username == user_data.username).first():
        raise HTTPException(status_code=409, detail="This username is already taken")

    new_user = User(
        username=user_data.username,
        email=user_data.email,
        hashed_password=hash_password(user_data.password),
        google_account=False,
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    return new_user

def authenticate_user(db: Session, credentials: UserLogin) -> User:
    """Handles verifying an email and password."""
    user = db.query(User).filter(User.email == credentials.email).first()
    if not user:
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    if user.google_account and not user.hashed_password:
        raise HTTPException(status_code=401, detail="This account uses Google sign-in. Please use 'Continue with Google'.")
    
    if not verify_password(credentials.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid email or password")
        
    return user

async def authenticate_google_user(db: Session, token: str) -> User:
    """Verifies a Google token and logs in or creates the user."""
    google_data = await verify_google_token(token)
    if not google_data:
        raise HTTPException(status_code=401, detail="Invalid Google token")

    email = google_data["email"]
    picture = google_data.get("picture")

    user = db.query(User).filter(User.email == email).first()

    if user:
        if picture and user.profile_picture != picture:
            user.profile_picture = picture
            db.commit()
            db.refresh(user)
    else:
        # NO BRACKETS NEEDED: Unpacking the split directly into two variables
        base_username, email_domain = email.split("@")
        username = base_username
        counter = 1
        while db.query(User).filter(User.username == username).first():
            username = f"{base_username}{counter}"
            counter += 1

        user = User(
            username=username,
            email=email,
            hashed_password=None,
            profile_picture=picture,
            google_account=True,
        )
        db.add(user)
        db.commit()
        db.refresh(user)

    return user

def process_refresh_token(db: Session, refresh_token: str) -> str:
    """Validates a refresh token and returns a new access token."""
    if not refresh_token:
        raise HTTPException(status_code=401, detail="Refresh token missing")

    # Strictly validate JWT signature, type and expiration first
    payload = verify_refresh_token(refresh_token)
    if not payload:
        raise HTTPException(status_code=401, detail="Invalid or expired refresh token")

    token_hash = hash_refresh_token(refresh_token)
    db_token = db.query(RefreshToken).filter(RefreshToken.token_hash == token_hash).first()

    if not db_token:
        raise HTTPException(status_code=401, detail="Invalid refresh token")
    if db_token.is_revoked:
        raise HTTPException(status_code=401, detail="Refresh token has been revoked")
    if db_token.expires_at < datetime.now(timezone.utc):
        raise HTTPException(status_code=401, detail="Refresh token has expired")

    return create_access_token(data={"sub": str(db_token.user_id)})

def revoke_refresh_token(db: Session, user: User, refresh_token: str):
    """Marks a refresh token as revoked in the database upon logout."""
    if refresh_token:
        token_hash = hash_refresh_token(refresh_token)
        db_token = (
            db.query(RefreshToken)
            .filter(
                RefreshToken.token_hash == token_hash,
                RefreshToken.user_id == user.id,
            )
            .first()
        )
        if db_token and not db_token.is_revoked:
            db_token.is_revoked = True
            db.commit()