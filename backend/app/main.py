from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# 1. Database Imports
from app.database.connection import engine, Base
from app.models.watchlist import Watchlist

# 2. Build the Tables!
Base.metadata.create_all(bind=engine)

# 3. Router Imports
from app.routes.search_routes import router as search_router
from app.routes.recommender_routes import router as recommender_router
from app.routes.watchlist_routes import router as watchlist_router
from app.routes.auth_routes import router as auth_router # <-- PLUGGED IN THE LOGIN DOORS!
from app.routes.anime import router as anime_router

# 4. App Initialization
app = FastAPI()

# 5. CORS Middleware (The Security Bypass for React)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"], # Locked to your React frontend!
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 6. Plug in all the doors
app.include_router(search_router)
app.include_router(recommender_router)
app.include_router(watchlist_router)
app.include_router(auth_router)
app.include_router(
    anime_router,
    prefix="/anime",
    tags=["Anime"]
)