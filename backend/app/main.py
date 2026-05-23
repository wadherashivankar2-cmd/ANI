from fastapi import FastAPI

from app.routes.search_routes import router as search_router
from app.routes.recommender_routes import router as recommender_router

app = FastAPI()

app.include_router(search_router)
app.include_router(recommender_router)
