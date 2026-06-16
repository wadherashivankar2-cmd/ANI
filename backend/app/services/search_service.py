import math
from rapidfuzz import fuzz

from app.utils.search_index import prefix_index, uid_to_anime

from app.utils.search_utils import (
    clean_text,
    starts_with_query,
    remove_duplicates
)

from app.services.cache_service import (
    get_search_cache,
    set_search_cache,
    get_auto_cache,
    set_auto_cache
)


def clean_nan(value):
    """Convert NaN values to None for JSON serialization."""
    if isinstance(value, float) and math.isnan(value):
        return None
    return value


# -----------------------------------
# AUTOCOMPLETE
# -----------------------------------

def autocomplete_search(query: str, limit=10):

    query = clean_text(query)

    if not query:
        return []

    cached = get_auto_cache(query)

    if cached:
        return cached[:limit]

    candidate_uids = prefix_index.get(query, [])

    results = []

    for uid in candidate_uids:
        anime = uid_to_anime.get(uid)
        if anime and starts_with_query(anime["clean_title"], query):
            results.append(anime)

    results = remove_duplicates(results)

    results = sorted(
        results,
        key=lambda x: clean_nan(x.get("members")) or 0,
        reverse=True
    )

    set_auto_cache(query, results)

    return results[:limit]


# -----------------------------------
# FULL SEARCH
# -----------------------------------

def search_anime(query: str, page: int = 1, limit: int = 30):

    query = clean_text(query)

    if not query:
        return {
            "page": page,
            "limit": limit,
            "total": 0,
            "results": []
        }

    # -----------------------------------
    # CACHE HIT
    # -----------------------------------

    cached = get_search_cache(query)

    if cached:
        full_results = cached

    else:

        results = []

        # -----------------------------------
        # EXACT MATCH
        # -----------------------------------

        for anime in uid_to_anime.values():

            if anime["clean_title"] == query:

                a = anime.copy()
                a["match_score"] = 1000

                results.append(a)

        # -----------------------------------
        # PREFIX CANDIDATES
        # -----------------------------------

        candidate_pool = []

        prefix_uids = prefix_index.get(query, [])
        for uid in prefix_uids:
            anime = uid_to_anime.get(uid)
            if anime:
                candidate_pool.append(anime)

        # -----------------------------------
        # CONTAINS CANDIDATES
        # -----------------------------------

        for anime in uid_to_anime.values():

            if query in anime["clean_title"]:
                candidate_pool.append(anime)

        # -----------------------------------
        # FUZZY FALLBACK
        # -----------------------------------

        if len(candidate_pool) < 30 and len(query) >= 3:

            for anime in uid_to_anime.values():

                similarity = fuzz.partial_ratio(
                    query,
                    anime["clean_title"]
                )

                if similarity >= 75:
                    candidate_pool.append(anime)

        # -----------------------------------
        # REMOVE DUPLICATES
        # -----------------------------------

        candidate_pool = remove_duplicates(candidate_pool)

        # -----------------------------------
        # SCORING
        # -----------------------------------

        for anime in candidate_pool:

            a = anime.copy()

            title = anime["clean_title"]

            # EXACT
            if title == query:
                a["match_score"] = 1000

            # PREFIX
            elif starts_with_query(title, query):
                a["match_score"] = 800

            # CONTAINS
            elif query in title:
                a["match_score"] = 500

            # FUZZY
            else:

                similarity = fuzz.partial_ratio(
                    query,
                    title
                )

                a["match_score"] = similarity

            results.append(a)

        # -----------------------------------
        # FINAL CLEANUP
        # -----------------------------------

        results = remove_duplicates(results)

        # -----------------------------------
        # SORTING
        # -----------------------------------

        full_results = sorted(
            results,
            key=lambda x: (
                x.get("match_score", 0),
                clean_nan(x.get("members")) or 0,
                clean_nan(x.get("score")) or 0
            ),
            reverse=True
        )

        # -----------------------------------
        # CACHE RESULTS
        # -----------------------------------

        set_search_cache(query, full_results)

    # -----------------------------------
    # PAGINATION
    # -----------------------------------

    total = len(full_results)

    start = (page - 1) * limit
    end = start + limit

    paginated = full_results[start:end]

    # -----------------------------------
    # RESPONSE
    # -----------------------------------
   
    return {
        "page": page,
        "limit": limit,
        "total": total,
        "results": [
            {
                "uid": anime["uid"],
                "title": anime["title"],
                "image_url": anime["image_url"],
                "score": clean_nan(anime.get("score")),
                "members": clean_nan(anime.get("members"))
            }
            for anime in paginated
        ]
    }


# -----------------------------------
# TEST
# -----------------------------------

if __name__ == "__main__":

    print("\n===== SEARCH TITAN =====\n")
    print(search_anime("shingeki no kyojin"))


