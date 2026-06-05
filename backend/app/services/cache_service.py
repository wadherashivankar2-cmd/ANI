import json
import redis
from app.core.redis_client import redis_client

# =================================================
# SEARCH CACHE
# =================================================

def get_search_cache(query: str):
    key = f"search:{query}"
    try:
        data = redis_client.get(key)
        if data:
            print(f"[CACHE HIT] {key}")
            return json.loads(data)
    except Exception as e:
        print(f"[CACHE ERROR] Redis connection failed during get: {e}")

    print(f"[CACHE MISS] {key}")
    return None


def set_search_cache(query: str, results, ttl=600):
    key = f"search:{query}"
    try:
        redis_client.setex(key, ttl, json.dumps(results))
    except Exception as e:
        print(f"[CACHE ERROR] Redis connection failed during set: {e}")


# =================================================
# AUTOCOMPLETE CACHE
# =================================================

def get_auto_cache(query: str):
    key = f"auto:{query}"
    try:
        data = redis_client.get(key)
        if data:
            print(f"[CACHE HIT] {key}")
            return json.loads(data)
    except Exception as e:
        print(f"[CACHE ERROR] Redis connection failed during get: {e}")

    print(f"[CACHE MISS] {key}")
    return None


def set_auto_cache(query: str, results, ttl=600):
    key = f"auto:{query}"
    try:
        redis_client.setex(key, ttl, json.dumps(results))
    except Exception as e:
        print(f"[CACHE ERROR] Redis connection failed during set: {e}")


# =================================================
# OPTIONAL HELPERS
# =================================================
# =================================================
# RECOMMENDATION CACHE
# =================================================

def get_recommendation_cache(uid: int, top_k: int):
    key = f"recommend:{uid}:{top_k}"
    try:
        data = redis_client.get(key)
        if data:
            print(f"[CACHE HIT] {key}")
            return json.loads(data)
    except Exception as e:
        print(f"[CACHE ERROR] Redis connection failed during get: {e}")

    print(f"[CACHE MISS] {key}")
    return None


def set_recommendation_cache(
    uid: int,
    top_k: int,
    results,
    ttl=3600
):
    key = f"recommend:{uid}:{top_k}"
    try:
        redis_client.setex(
            key,
            ttl,
            json.dumps(results)
        )
    except Exception as e:
        print(f"[CACHE ERROR] Redis connection failed during set: {e}")



# =================================================
# TRENDING CACHE (Global - same for all users)
# =================================================

def get_trending_cache(limit: int):
    key = f'trending:{limit}'
    try:
        data = redis_client.get(key)
        if data:
            print(f'[CACHE HIT] {key}')
            return json.loads(data)
    except Exception as e:
        print(f"[CACHE ERROR] Redis connection failed during get: {e}")

    print(f'[CACHE MISS] {key}')
    return None


def set_trending_cache(limit: int, results, ttl=3600):  # 1 day
    key = f'trending:{limit}'
    try:
        redis_client.setex(key, ttl, json.dumps(results))
    except Exception as e:
        print(f"[CACHE ERROR] Redis connection failed during set: {e}")


# =================================================
# TOP-RATED CACHE (Global - same for all users)
# =================================================

def get_top_rated_cache(limit: int):
    key = f'top-rated:{limit}'
    try:
        data = redis_client.get(key)
        if data:
            print(f'[CACHE HIT] {key}')
            return json.loads(data)
    except Exception as e:
        print(f"[CACHE ERROR] Redis connection failed during get: {e}")

    print(f'[CACHE MISS] {key}')
    return None


def set_top_rated_cache(limit: int, results, ttl=3600):  # 1 day
    key = f'top-rated:{limit}'
    try:
        redis_client.setex(key, ttl, json.dumps(results))
    except Exception as e:
        print(f"[CACHE ERROR] Redis connection failed during set: {e}")


# =================================================
# FORGED-FOR-YOU CACHE (Keyed by genres)
# =================================================

def get_forged_cache(genres: list, limit: int):
    # Sort genres to create consistent key regardless of order
    genres_key = ','.join(sorted(genres))
    key = f'forged:{genres_key}:{limit}'
    try:
        data = redis_client.get(key)
        if data:
            print(f'[CACHE HIT] {key}')
            return json.loads(data)
    except Exception as e:
        print(f"[CACHE ERROR] Redis connection failed during get: {e}")

    print(f'[CACHE MISS] {key}')
    return None


def set_forged_cache(genres: list, limit: int, results, ttl=86400):  # 1 day
    genres_key = ','.join(sorted(genres))
    key = f'forged:{genres_key}:{limit}'
    try:
        redis_client.setex(key, ttl, json.dumps(results))
    except Exception as e:
        print(f"[CACHE ERROR] Redis connection failed during set: {e}")
