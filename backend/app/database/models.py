"""
──────────────────────────────────────────────
Database Models
──────────────────────────────────────────────
SQLAlchemy ORM models for the application.
Each class maps to a PostgreSQL table.
"""

from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from .connection import Base


class User(Base):
    """
    User model — stores account information.

    Fields:
        id              : Primary key, auto-incremented
        username        : Unique display name
        email           : Unique email address
        hashed_password : bcrypt-hashed password (null for Google-only accounts)
        profile_picture : URL to avatar image (optional)
        google_account  : True if the user signed up via Google OAuth
        created_at      : Timestamp of account creation (auto-set)
    """

    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    username = Column(String(50), unique=True, index=True, nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=True)  # Null for Google-only users
    profile_picture = Column(String(500), nullable=True, default=None)
    google_account = Column(Boolean, default=False, nullable=False)
    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )

    # ── Relationships ──────────────────────────────────────
    refresh_tokens = relationship(
        "RefreshToken",
        back_populates="user",
        cascade="all, delete-orphan",
    )

    def __repr__(self):
        return f"<User(id={self.id}, username='{self.username}', email='{self.email}')>"


class RefreshToken(Base):
    """
    RefreshToken model — stores hashed refresh tokens for the dual-token
    authentication system.

    Design notes:
        • Only the SHA-256 hash of the token is persisted; the raw token is
          returned to the client exactly once at creation time.
        • ``is_revoked`` allows immediate invalidation without deleting the
          row (useful for audit trails).
        • Cascade delete on user_id ensures all tokens are removed when the
          parent user is deleted.

    Fields:
        id          : Primary key, auto-incremented
        user_id     : FK → users.id  (cascade delete)
        token_hash  : SHA-256 hash of the refresh token (indexed for fast lookup)
        expires_at  : Absolute expiry timestamp (timezone-aware)
        is_revoked  : Soft-revocation flag
        created_at  : Timestamp of token creation (auto-set)
    """

    __tablename__ = "refresh_tokens"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(
        Integer,
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    token_hash = Column(String(255), nullable=False, index=True)
    expires_at = Column(DateTime(timezone=True), nullable=False)
    is_revoked = Column(Boolean, default=False, nullable=False)
    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )

    # ── Relationships ──────────────────────────────────────
    user = relationship("User", back_populates="refresh_tokens")

    def __repr__(self):
        return (
            f"<RefreshToken(id={self.id}, user_id={self.user_id}, "
            f"revoked={self.is_revoked})>"
        )


class ColdStartPreference(Base):
    """
    ColdStartPreference model — stores user preferences from cold start flow.

    Fields:
        id              : Primary key, auto-incremented
        user_id         : FK → users.id (cascade delete)
        genres          : JSON string of selected genres
        animes          : JSON string of selected anime IDs/titles
        created_at      : Timestamp of preference creation (auto-set)
        updated_at      : Timestamp of last update (auto-set)
    """

    __tablename__ = "cold_start_preferences"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(
        Integer,
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        unique=True,  # One preference record per user
        index=True,
    )
    genres = Column(Text, nullable=False)  # JSON string: ["Action", "Adventure", ...]
    animes = Column(Text, nullable=False)  # JSON string: [{"uid": "...", "title": "..."}, ...]
    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )
    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False,
    )

    # ── Relationships ──────────────────────────────────────
    user = relationship("User", backref="cold_start_preferences")

    def __repr__(self):
        return f"<ColdStartPreference(id={self.id}, user_id={self.user_id})>"


class OTP(Base):
    """
    OTP model — temporarily stores verification codes for authentication.
    
    Fields:
        id          : Primary key, auto-incremented
        email       : User email address (indexed for fast lookup)
        otp         : 6-digit numeric string
        expires_at  : Absolute expiry timestamp (timezone-aware)
        created_at  : Timestamp of token creation (auto-set)
    """

    __tablename__ = "otps"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    email = Column(String(255), nullable=False, index=True)
    otp = Column(String(6), nullable=False)
    expires_at = Column(DateTime(timezone=True), nullable=False)
    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )

    def __repr__(self):
        return f"<OTP(id={self.id}, email='{self.email}', code='{self.otp}', expires_at={self.expires_at})>"
