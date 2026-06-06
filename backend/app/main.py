from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded

# 🚨 FIX: Import the shared limiter instance
from app.limiter import limiter 

# 1. Database Imports
from app.database.connection import engine, Base
from app.models.watchlist import Watchlist

# 2. Build the Tables!
Base.metadata.create_all(bind=engine)

# 3. Router Imports
from app.routes.search_routes import router as search_router
from app.routes.recommender_routes import router as recommender_router
from app.routes.watchlist_routes import router as watchlist_router
from app.routes.auth_routes import router as auth_router
from app.routes.cold_start_routes import router as cold_start_router 
from app.routes.anime import router as anime_router
from app.routes.public_routes import router as public_router

# 4. App Initialization
app = FastAPI()

# 🚨 Tell your app to use the imported limiter
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

# 5. CORS Middleware
# 🚨 FIX: Added 127.0.0.1 to the allowed origins list, and expanded to support port 3001
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:3001",
        "http://127.0.0.1:3001",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 6. Plug in all the doors
app.include_router(search_router)
app.include_router(recommender_router)
app.include_router(watchlist_router)
app.include_router(auth_router)
app.include_router(cold_start_router)
app.include_router(
    anime_router,
    prefix="/anime",
    tags=["Anime"]
)
app.include_router(
    public_router,
    prefix="/api/v1/public",
    tags=["Public"]
)
