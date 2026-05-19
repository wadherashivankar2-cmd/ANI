"""
──────────────────────────────────────────────
FastAPI Application Entry Point
──────────────────────────────────────────────
Initialises the FastAPI app with:
  - CORS middleware
  - Database table creation
  - Route registration
  - Health check endpoint

Run with:
  uvicorn app.main:app --reload --port 8000
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from app.config import get_settings
from app.database.connection import engine, Base
from app.routes.auth_routes import router as auth_router

settings = get_settings()


# ─── Lifespan Event ──────────────────────────
# This runs once when the server starts up and creates
# all database tables if they don't exist yet.
@asynccontextmanager
async def lifespan(app: FastAPI):
    """Create database tables on startup."""
    print("🚀 Starting up — creating database tables...")
    Base.metadata.create_all(bind=engine)
    print("✅ Database tables ready")
    yield
    print("👋 Shutting down...")


# ─── App Instance ────────────────────────────
app = FastAPI(
    title="Auth System API",
    description="Modern JWT + Google OAuth authentication system",
    version="1.0.0",
    lifespan=lifespan,
)


# ─── CORS Middleware ─────────────────────────
# Allows the React frontend to make requests to this API
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        settings.FRONTEND_URL,   # React dev server
        "http://localhost:5173",  # Vite default
        "http://localhost:3000",  # CRA default
    ],
    allow_credentials=True,
    allow_methods=["*"],        # Allow all HTTP methods
    allow_headers=["*"],        # Allow all headers (including Authorization)
)


# ─── Register Routes ────────────────────────
app.include_router(auth_router, prefix="/api")
# All auth routes are now available at /api/auth/...


# ─── Health Check ────────────────────────────
@app.get("/", tags=["Health"])
def health_check():
    """Simple health check endpoint."""
    return {
        "status": "healthy",
        "message": "Auth System API is running",
        "docs": f"{settings.BACKEND_URL}/docs",
    }
