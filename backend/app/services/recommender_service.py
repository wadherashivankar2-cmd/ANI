"""
Recommender Service
"""

from typing import Dict, List
import logging

from app.models.recommenders.hybrid_recommender import recommend_hybrid
from app.services.cache_service import (
    get_recommendation_cache,
    set_recommendation_cache
)

logger = logging.getLogger(__name__)

__all__ = ["get_hybrid_recommendations"]


def get_hybrid_recommendations(
    uid: int,
    top_k: int = 15
) -> List[Dict]:

    # -----------------------------
    # CACHE HIT
    # -----------------------------
    cached = get_recommendation_cache(uid, top_k)

    if cached:
        return cached

    # -----------------------------
    # GENERATE RECOMMENDATIONS
    # -----------------------------
    try:
        results = recommend_hybrid(uid, top_k=top_k)
    except Exception as e:
        # Catch missing cold-start preference errors gracefully
        logger.warning(
            f"Failed to generate recommendations for user {uid}: {e}")
        # Return an empty list so FastAPI returns HTTP 200 with [] instead of HTTP 404/500
        return []

    if not results:
        return []

    # -----------------------------
    # STORE CACHE
    # -----------------------------
    set_recommendation_cache(uid, top_k, results)

    return results


if __name__ == "__main__":
    results = get_hybrid_recommendations(uid=5114, top_k=10)

    print(f"Total recommendations: {len(results)}\n")

    for anime in results:
        print(anime)
