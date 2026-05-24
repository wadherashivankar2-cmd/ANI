from fastapi import APIRouter
from app.services.jikan_service import get_anime_details

router = APIRouter()

@router.get("/{mal_id}")
def anime_details(mal_id: int):

    return get_anime_details(mal_id)