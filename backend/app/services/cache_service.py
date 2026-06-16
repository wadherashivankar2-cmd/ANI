import json
import redis
from cachetools import TTLCache

from app.core.redis_client import redis_client

# =================================================
# L1 IN-MEMORY CACHE
# =================================================

_l1_cache = TTLCache(
    maxsize=1000,  # Maximum entries stored in memory
    ttl=60         # L1 cache lifetime in seconds
)

# =================================================
# GENERIC CACHE HELPERS
# =================================================

def get_cache(key: str):
    # L1 Cache
    if key in _l1_cache:
        print(f"[L1 HIT] {key}")
        return _l1_cache[key]

    # Redis Cache
    try:
        data = redis_client.get(key)

        if data:
            parsed = json.loads(data)

            _l1_cache[key] = parsed

            print(f"[REDIS HIT] {key}")
            return parsed

    except redis.RedisError as e:
        print(f"[REDIS ERROR] GET {key}: {e}")

    print(f"[CACHE MISS] {key}")
    return None


def set_cache(key: str, value, ttl: int):
    # L1 Cache
    _l1_cache[key] = value

    # Redis Cache
    try:
        redis_client.setex(
            key,
            ttl,
            json.dumps(value)
        )

    except redis.RedisError as e:
        print(f"[REDIS ERROR] SET {key}: {e}")


# =================================================
# SEARCH CACHE
# =================================================

def get_search_cache(query: str):
    return get_cache(f"search:{query}")


def set_search_cache(query: str, results, ttl=600):
    set_cache(
        f"search:{query}",
        results,
        ttl
    )


# =================================================
# AUTOCOMPLETE CACHE
# =================================================

def get_auto_cache(query: str):
    return get_cache(f"auto:{query}")


def set_auto_cache(query: str, results, ttl=600):
    set_cache(
        f"auto:{query}",
        results,
        ttl
    )


# =================================================
# RECOMMENDATION CACHE
# =================================================

def get_recommendation_cache(uid: int, top_k: int):
    return get_cache(
        f"recommend:{uid}:{top_k}"
    )


def set_recommendation_cache(
    uid: int,
    top_k: int,
    results,
    ttl=3600
):
    set_cache(
        f"recommend:{uid}:{top_k}",
        results,
        ttl
    )


# =================================================
# TRENDING CACHE
# =================================================

def get_trending_cache(limit: int):
    return get_cache(
        f"trending:{limit}"
    )


def set_trending_cache(
    limit: int,
    results,
    ttl=3600
):
    set_cache(
        f"trending:{limit}",
        results,
        ttl
    )


# =================================================
# TOP RATED CACHE
# =================================================

def get_top_rated_cache(limit: int):
    return get_cache(
        f"top-rated:{limit}"
    )


def set_top_rated_cache(
    limit: int,
    results,
    ttl=86400
):
    set_cache(
        f"top-rated:{limit}",
        results,
        ttl
    )


# =================================================
# FORGED FOR YOU CACHE
# =================================================

def get_forged_cache(
    genres: list,
    limit: int
):
    genres_key = ",".join(
        sorted(genres)
    )

    return get_cache(
        f"forged:{genres_key}:{limit}"
    )


def set_forged_cache(
    genres: list,
    limit: int,
    results,
    ttl=86400
):
    genres_key = ",".join(
        sorted(genres)
    )

    set_cache(
        f"forged:{genres_key}:{limit}",
        results,
        ttl
    )
