"""
Recommender Routes

Provides API endpoints for hybrid anime recommendations.
"""

from fastapi import APIRouter, Query

from app.services.recommender_service import (
    get_hybrid_recommendations
)

router = APIRouter(
    prefix="/recommend",
    tags=["Recommendations"]
)


# -----------------------------------
# HYBRID RECOMMENDATIONS
# -----------------------------------

@router.get("/")
def recommend_anime(
    uid: int = Query(..., ge=1),
    top_k: int = Query(15, ge=1, le=50)
):
    """
    Get hybrid anime recommendations for a user.

    Example:
    /recommend?uid=5114&top_k=10
    """

    results = get_hybrid_recommendations(
        uid=uid,
        top_k=top_k
    )

    return {
        "uid": uid,
        "count": len(results),
        "results": results
    }