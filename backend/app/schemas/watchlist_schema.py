from pydantic import BaseModel
from typing import Optional

# The base blueprint
class WatchlistBase(BaseModel):
    anime_id: int
    title: Optional[str] = None
    image_url: Optional[str] = None
    status: str = "to_watch"

# What the frontend sends when adding an anime
class WatchlistCreate(WatchlistBase):
    user_id: str 

# What we send back to the frontend
class WatchlistResponse(WatchlistBase):
    id: int
    user_id: str
    # 🚨 Removed created_at to perfectly match your database model

    class Config:
        from_attributes = True