"""
Recommender Service
"""

from typing import Dict, List

from app.models.recommenders.hybrid_recommender import recommend_hybrid

from app.services.cache_service import (
    get_recommendation_cache,
    set_recommendation_cache
)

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
    results = recommend_hybrid(uid, top_k=top_k)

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