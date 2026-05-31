"""
──────────────────────────────────────────────
Cold Start Preference Schemas
──────────────────────────────────────────────
Pydantic schemas for cold start preference validation and serialization.
"""

from pydantic import BaseModel, Field
from typing import List, Dict, Any, Optional
from datetime import datetime


class ColdStartPreferenceBase(BaseModel):
    """Base schema for cold start preferences."""
    genres: List[str] = Field(..., description="List of selected genres")
    animes: List[Dict[str, Any]] = Field(..., description="List of selected anime with uid and title")


class ColdStartPreferenceCreate(ColdStartPreferenceBase):
    """Schema for creating cold start preferences."""
    pass


class ColdStartPreferenceUpdate(ColdStartPreferenceBase):
    """Schema for updating cold start preferences."""
    pass


class ColdStartPreferenceResponse(BaseModel):
    """Schema for cold start preference response."""
    id: int
    user_id: int
    genres: List[str]
    animes: List[Dict[str, Any]]
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class ColdStartPreferenceRequest(BaseModel):
    """Schema for cold start preference request (for signup flow)."""
    genres: List[str] = Field(..., description="List of selected genres")
    animes: List[Dict[str, Any]] = Field(..., description="List of selected anime with uid and title")
