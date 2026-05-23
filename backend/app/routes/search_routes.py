"""
Search Routes

Provides API endpoints for:
- autocomplete search
- full anime search with pagination
"""

from fastapi import APIRouter, Query

from app.services.search_service import (
    autocomplete_search,
    search_anime
)

router = APIRouter(
    prefix="/search",
    tags=["Search"]
)


# -----------------------------------
# AUTOCOMPLETE
# -----------------------------------

@router.get("/autocomplete")
def autocomplete(
    q: str = Query(..., min_length=1),
    limit: int = Query(10, ge=1, le=20)
):
    """
    Fast autocomplete endpoint.

    Example:
    /search/autocomplete?q=nar
    """

    results = autocomplete_search(q, limit)

    return {
        "query": q,
        "count": len(results),
        "results": [
            {
                "uid": anime["uid"],
                "title": anime["title"],
                "image_url": anime["image_url"]
            }
            for anime in results
        ]
    }


# -----------------------------------
# FULL SEARCH
# -----------------------------------

@router.get("/")
def full_search(
    q: str = Query(..., min_length=1),
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=50)
):
    """
    Full anime search endpoint.

    Example:
    /search?q=dragon&page=1&limit=20
    """

    return search_anime(
        query=q,
        page=page,
        limit=limit
    )