from sqlalchemy import Column, Integer, String, DateTime
from sqlalchemy.sql import func
from app.database.connection import Base # Double check this matches where your Base is defined!

class Watchlist(Base):
    __tablename__ = "watchlists"

    id = Column(Integer, primary_key=True, index=True)
    
    # Who owns this watchlist entry?
    user_id = Column(Integer, nullable=False, index=True)
    
    # Which anime is it? (Matches the ID in your friend's cleaned dataset)
    anime_id = Column(Integer, nullable=False)
    
    # Is it 'to_watch' or 'completed'?
    status = Column(String, default="to_watch", nullable=False)
    
    # When did they add it?
    created_at = Column(DateTime(timezone=True), server_default=func.now())