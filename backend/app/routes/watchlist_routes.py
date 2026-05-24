from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

# Adjust these imports if your SessionLocal is located somewhere else!
from app.database.connection import SessionLocal 
from app.models.watchlist import Watchlist
from app.schemas.watchlist_schema import WatchlistCreate, WatchlistResponse

router = APIRouter(prefix="/watchlist", tags=["Watchlist"])

# Dependency to get the database session
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.post("/add", response_model=WatchlistResponse)
def add_to_watchlist(item: WatchlistCreate, db: Session = Depends(get_db)):
    # 1. Check if this anime is already on the user's list
    existing_item = db.query(Watchlist).filter(
        Watchlist.user_id == item.user_id,
        Watchlist.anime_id == item.anime_id
    ).first()

    if existing_item:
        # If it exists, just update the status (e.g., changing from 'to_watch' to 'completed')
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
def get_user_watchlist(user_id: int, status: str = None, db: Session = Depends(get_db)):
    # 1. Find all items belonging to this user
    query = db.query(Watchlist).filter(Watchlist.user_id == user_id)
    
    # 2. If the frontend asks for a specific status ("to_watch" or "completed"), filter it!
    if status:
        query = query.filter(Watchlist.status == status)
        
    return query.all()