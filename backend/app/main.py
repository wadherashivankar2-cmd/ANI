from fastapi import FastAPI

from app.routes.search_routes import router as search_router
from app.routes.recommender_routes import router as recommender_router
from app.routes.anime import router as anime_router

from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(search_router)
app.include_router(recommender_router)
app.include_router(
    anime_router,
    prefix="/anime",
    tags=["Anime"]
)
