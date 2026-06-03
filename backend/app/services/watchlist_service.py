from sqlalchemy.orm import Session
from typing import List
from app.models.watchlist import Watchlist


def get_latest_watchlist_animes(
    db: Session,
    user_id: str,
    limit: int = 10
) -> List[Watchlist]:
    """
    Get the latest completed watchlist entries for a specific user,
    ordered by ID descending.
    """
    return db.query(Watchlist).filter(
        Watchlist.user_id == str(user_id),
        Watchlist.status == "completed"
    ).order_by(
        Watchlist.id.desc()
    ).limit(limit).all()
