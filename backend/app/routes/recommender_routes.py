"""
Recommender Routes

Provides API endpoints for hybrid anime recommendations.
"""

from fastapi import APIRouter, Query, status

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

@router.get("/", status_code=status.HTTP_200_OK)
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

    # If no recommendations/preferences are found for new users, return 200 with fallback flag
    if not results:
        return {
            "uid": uid,
            "has_preferences": False,
            "count": 0,
            "results": []
        }

    return {
        "uid": uid,
        "has_preferences": True,
        "count": len(results),
        "results": results
    }
