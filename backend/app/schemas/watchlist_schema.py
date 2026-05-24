from pydantic import BaseModel
from datetime import datetime

# The base blueprint
class WatchlistBase(BaseModel):
    anime_id: int
    status: str = "to_watch"  

# What the frontend sends when adding an anime
class WatchlistCreate(WatchlistBase):
    user_id: int 

# What we send back to the frontend
class WatchlistResponse(WatchlistBase):
    id: int
    user_id: int
    created_at: datetime

    class Config:
        from_attributes = True