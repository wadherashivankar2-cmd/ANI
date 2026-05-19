"""
──────────────────────────────────────────────
Database Models
──────────────────────────────────────────────
SQLAlchemy ORM models for the application.
Each class maps to a PostgreSQL table.
"""

from sqlalchemy import Column, Integer, String, Boolean, DateTime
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

    def __repr__(self):
        return f"<User(id={self.id}, username='{self.username}', email='{self.email}')>"
