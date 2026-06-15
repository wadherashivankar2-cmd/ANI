"""
──────────────────────────────────────────────
Pydantic Schemas (Request / Response Models)
──────────────────────────────────────────────
These schemas handle request validation and
response serialization for all auth endpoints.
"""

from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from datetime import datetime


# ═══════════════════════════════════════════════
#  REQUEST SCHEMAS
# ═══════════════════════════════════════════════

class UserCreate(BaseModel):
    """Schema for user registration (sign-up)."""

    username: str = Field(
        ...,
        min_length=3,
        max_length=50,
        description="Unique display name",
        examples=["johndoe"],
    )
    email: EmailStr = Field(
        ...,
        description="Valid email address",
        examples=["john@example.com"],
    )
    password: str = Field(
        ...,
        min_length=8,
        max_length=128,
        description="Password (min 8 characters)",
        examples=["StrongP@ss1"],
    )
    otp: str = Field(
        ...,
        min_length=6,
        max_length=6,
        description="Verification code",
        examples=["123456"],
    )


class UserLogin(BaseModel):
    """Schema for user login."""

    email: EmailStr = Field(
        ...,
        description="Registered email address",
        examples=["john@example.com"],
    )
    password: str = Field(
        ...,
        description="Account password",
        examples=["StrongP@ss1"],
    )


class GoogleAuthRequest(BaseModel):
    """Schema for Google OAuth sign-in."""

    token: str = Field(
        ...,
        description="Google ID token from the frontend",
    )


# ═══════════════════════════════════════════════
#  RESPONSE SCHEMAS
# ═══════════════════════════════════════════════

class UserResponse(BaseModel):
    """User data returned in API responses (no sensitive fields)."""

    id: int
    username: str
    email: str
    profile_picture: Optional[str] = None
    google_account: bool
    created_at: datetime

    class Config:
        from_attributes = True  # Allows creating from ORM model instances


class TokenResponse(BaseModel):
    """Response containing the JWT access token and refresh token."""

    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    user: UserResponse


class RefreshRequest(BaseModel):
    """Schema for token refresh request."""

    refresh_token: Optional[str] = None


class MessageResponse(BaseModel):
    """Generic message response."""

    message: str


class OTPRequest(BaseModel):
    """Schema for requesting a new OTP."""
    email: EmailStr = Field(
        ...,
        description="The email address to send the verification code to",
        examples=["user@example.com"],
    )


class OTPVerify(BaseModel):
    """Schema for verifying an OTP."""
    email: EmailStr = Field(
        ...,
        description="The user email address",
        examples=["user@example.com"],
    )
    otp: str = Field(
        ...,
        min_length=6,
        max_length=6,
        description="The 6-digit verification code",
        examples=["123456"],
    )
