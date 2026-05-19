"""
──────────────────────────────────────────────
Database Connection
──────────────────────────────────────────────
Sets up the SQLAlchemy engine, session factory,
and a dependency for FastAPI route injection.
"""

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
from app.config import get_settings

settings = get_settings()

# ─── Engine ──────────────────────────────────
# pool_pre_ping=True ensures stale connections are recycled automatically
engine = create_engine(
    settings.DATABASE_URL,
    pool_pre_ping=True,
    echo=False,  # Set to True for SQL debug logging
)

# ─── Session Factory ─────────────────────────
# Each request gets its own session via the `get_db` dependency
SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine,
)

# ─── Declarative Base ────────────────────────
# All ORM models inherit from this base class
Base = declarative_base()


def get_db():
    """
    FastAPI dependency that provides a database session.
    The session is automatically closed after the request.

    Usage in routes:
        @router.get("/example")
        def example(db: Session = Depends(get_db)):
            ...
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
