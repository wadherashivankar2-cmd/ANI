from sqlalchemy import Column, Integer, String
from app.database.connection import Base

class Watchlist(Base):
    __tablename__ = "watchlist"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(String, index=True)
    anime_id = Column(Integer, index=True)
    title = Column(String)
    image_url = Column(String)
    status = Column(String, default="to_watch")