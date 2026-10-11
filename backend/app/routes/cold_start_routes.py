"""
──────────────────────────────────────────────
Cold Start Preference Routes
──────────────────────────────────────────────
API endpoints for managing user cold start preferences.
"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime
from pydantic import BaseModel
import json

from ..database import get_db
from ..database.models import ColdStartPreference, User
from ..schemas import (
    ColdStartPreferenceCreate,
    ColdStartPreferenceUpdate,
    ColdStartPreferenceResponse,
    ColdStartPreferenceRequest,
)
from ..dependencies import get_current_user

router = APIRouter(prefix="/api/v1/cold-start", tags=["Cold Start"])


@router.post("/preferences", response_model=ColdStartPreferenceResponse, status_code=status.HTTP_201_CREATED)
def create_cold_start_preference(
    preference: ColdStartPreferenceCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Create or update cold start preferences for the current user.

    If preferences already exist, they will be updated.
    """
    # Check if preferences already exist
    existing = db.query(ColdStartPreference).filter(
        ColdStartPreference.user_id == current_user.id
    ).first()

    if existing:
        # Update existing preferences
        existing.genres = json.dumps(preference.genres)
        existing.animes = json.dumps(preference.animes)
        db.commit()
        db.refresh(existing)

        # Convert back to response format
        return ColdStartPreferenceResponse(
            id=existing.id,
            user_id=existing.user_id,
            genres=json.loads(existing.genres),
            animes=json.loads(existing.animes),
            created_at=existing.created_at,
            updated_at=existing.updated_at,
        )
    else:
        # Create new preferences
        new_preference = ColdStartPreference(
            user_id=current_user.id,
            genres=json.dumps(preference.genres),
            animes=json.dumps(preference.animes),
        )
        db.add(new_preference)
        db.commit()
        db.refresh(new_preference)

        # Convert back to response format
        return ColdStartPreferenceResponse(
            id=new_preference.id,
            user_id=new_preference.user_id,
            genres=json.loads(new_preference.genres),
            animes=json.loads(new_preference.animes),
            created_at=new_preference.created_at,
            updated_at=new_preference.updated_at,
        )


@router.get("/preferences", status_code=status.HTTP_200_OK)
def get_cold_start_preference(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Get cold start preferences for the current user.
    Returns 200 with empty genres/animes if preferences have not been set yet.
    """
    preference = db.query(ColdStartPreference).filter(
        ColdStartPreference.user_id == current_user.id
    ).first()

    if not preference:
        # Return 200 OK with empty lists instead of raising a 404 exception
        return {
            "id": None,
            "user_id": current_user.id,
            "has_preferences": False,
            "genres": [],
            "animes": [],
            "created_at": None,
            "updated_at": None,
        }

    return {
        "id": preference.id,
        "user_id": preference.user_id,
        "has_preferences": True,
        "genres": json.loads(preference.genres) if isinstance(preference.genres, str) else preference.genres,
        "animes": json.loads(preference.animes) if isinstance(preference.animes, str) else preference.animes,
        "created_at": preference.created_at,
        "updated_at": preference.updated_at,
    }


@router.put("/preferences", response_model=ColdStartPreferenceResponse)
def update_cold_start_preference(
    preference: ColdStartPreferenceUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Update cold start preferences for the current user.
    """
    existing = db.query(ColdStartPreference).filter(
        ColdStartPreference.user_id == current_user.id
    ).first()

    if not existing:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Cold start preferences not found"
        )

    existing.genres = json.dumps(preference.genres)
    existing.animes = json.dumps(preference.animes)
    db.commit()
    db.refresh(existing)

    return ColdStartPreferenceResponse(
        id=existing.id,
        user_id=existing.user_id,
        genres=json.loads(existing.genres),
        animes=json.loads(existing.animes),
        created_at=existing.created_at,
        updated_at=existing.updated_at,
    )


@router.delete("/preferences", status_code=status.HTTP_204_NO_CONTENT)
def delete_cold_start_preference(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Delete cold start preferences for the current user.
    """
    preference = db.query(ColdStartPreference).filter(
        ColdStartPreference.user_id == current_user.id
    ).first()

    if not preference:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Cold start preferences not found"
        )

    db.delete(preference)
    db.commit()

    return None
