from rapidfuzz import fuzz

from app.utils.search_index import prefix_index, uid_to_anime
from app.utils.search_utils import (
    clean_text,
    starts_with_query,
    contains_query,
    remove_duplicates
)

from app.services.cache_service import (
    get_search_cache,
    set_search_cache,
    get_auto_cache,
    set_auto_cache
)

# -----------------------------------
# AUTOCOMPLETE
# -----------------------------------

def autocomplete_search(query: str, limit=10):
    cached = get_auto_cache(query)
    if cached:
        return cached[:limit]

    query = clean_text(query)
    if not query:
        return []

    candidates = prefix_index.get(query, [])
    results = []

    for anime in candidates:
        if starts_with_query(anime["clean_title"], query):
            results.append(anime)

    results = remove_duplicates(results)

    # lightweight sorting (keep fast)
    results = sorted(results, key=lambda x: x.get("members", 0), reverse=True)

    set_auto_cache(query, results)

    return results[:limit]


# -----------------------------------
# FULL SEARCH (PAGINATED + CACHE FULL LIST ONLY)
# -----------------------------------

def search_anime(query: str, page: int = 1, limit: int = 20):

    query = clean_text(query)
    if not query:
        return {
            "page": page,
            "limit": limit,
            "total": 0,
            "results": []
        }

    # -----------------------------
    # CACHE HIT (FULL LIST)
    # -----------------------------
    cached = get_search_cache(query)

    if cached:
        full_results = cached
    else:
        results = []

        # 1. EXACT MATCH
        for anime in uid_to_anime.values():
            if anime["clean_title"] == query:
                a = anime.copy()
                a["match_score"] = 1000
                results.append(a)

        # 2. PREFIX MATCH
        prefix_candidates = prefix_index.get(query, [])

        for anime in prefix_candidates:
            a = anime.copy()

            if starts_with_query(anime["clean_title"], query):
                a["match_score"] = 800
            elif contains_query(anime["clean_title"], query):
                a["match_score"] = 500
            else:
                a["match_score"] = 300

            results.append(a)

        # 3. FUZZY MATCH
        for anime in uid_to_anime.values():
            similarity = fuzz.ratio(query, anime["clean_title"])

            if similarity >= 75:
                a = anime.copy()
                a["match_score"] = similarity
                results.append(a)

        # -----------------------------
        # CLEAN + DEDUPE
        # -----------------------------
        results = remove_duplicates(results)

        # -----------------------------
        # SORT (FINAL RANKING)
        # -----------------------------
        results = sorted(
            results,
            key=lambda x: (
                x.get("match_score", 0),
                x.get("members", 0),
                x.get("score", 0)
            ),
            reverse=True
        )

        full_results = results

        # CACHE FULL LIST ONLY
        set_search_cache(query, full_results)

    # -----------------------------------
    # PAGINATION
    # -----------------------------------
    total = len(full_results)

    start = (page - 1) * limit
    end = start + limit

    if start >= total:
        return {
            "page": page,
            "limit": limit,
            "total": total,
            "results": []
        }

    paginated = full_results[start:end]

    return {
        "page": page,
        "limit": limit,
        "total": total,
        "results": [
            {
                "uid": a["uid"],
                "title": a["title"],
                "image_url": a["image_url"],
                "score": a["score"],
                "members": a["members"]
            }
            for a in paginated
        ]
    }


# -----------------------------------
# TEST
# -----------------------------------

if __name__ == "__main__":
    print("\n===== AUTOCOMPLETE TEST =====\n")
    print(autocomplete_search("nar"))

    print("\n===== FULL SEARCH PAGE 1 =====\n")
    print(search_anime("dragon", page=1, limit=10))

    print("\n===== FULL SEARCH PAGE 2 =====\n")
    print(search_anime("dragon", page=2, limit=10))