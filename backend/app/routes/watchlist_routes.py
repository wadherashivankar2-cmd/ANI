from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from app.database.connection import SessionLocal 
from app.models.watchlist import Watchlist
from app.schemas.watchlist_schema import WatchlistCreate, WatchlistResponse

router = APIRouter(prefix="/api/watchlist", tags=["Watchlist"])

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# 🚨 THE FIX: Removed @limiter.limit("5/minute") and "request: Request"
@router.post("/add", response_model=WatchlistResponse)
def add_to_watchlist(item: WatchlistCreate, db: Session = Depends(get_db)):
    # 1. Check if this anime is already on the user's list
    existing_item = db.query(Watchlist).filter(
        Watchlist.user_id == str(item.user_id),
        Watchlist.anime_id == item.anime_id
    ).first()

    if existing_item:
        # If it exists, update the status
        existing_item.status = item.status
        db.commit()
        db.refresh(existing_item)
        return existing_item

    # 2. If it doesn't exist, create a brand new entry
    new_item = Watchlist(**item.model_dump())
    db.add(new_item)
    db.commit()
    db.refresh(new_item)
    return new_item

@router.get("/{user_id}", response_model=List[WatchlistResponse])
def get_user_watchlist(user_id: str, status: str = None, db: Session = Depends(get_db)):
    query = db.query(Watchlist).filter(Watchlist.user_id == str(user_id))
    if status:
        query = query.filter(Watchlist.status == status)
    return query.all()

@router.get("/{user_id}/latest", response_model=List[WatchlistResponse])
def get_latest_watchlist(user_id: str, db: Session = Depends(get_db)):
    from app.services.watchlist_service import get_latest_watchlist_animes
    return get_latest_watchlist_animes(db, user_id, limit=10)

@router.delete("/{user_id}/{anime_id}")
def remove_from_watchlist(user_id: str, anime_id: int, db: Session = Depends(get_db)):
    existing_item = db.query(Watchlist).filter(
        Watchlist.user_id == str(user_id),
        Watchlist.anime_id == anime_id
    ).first()

    if not existing_item:
        raise HTTPException(status_code=404, detail="Anime not found in vault")

    db.delete(existing_item)
    db.commit()
    return {"message": "Successfully removed from vault"}