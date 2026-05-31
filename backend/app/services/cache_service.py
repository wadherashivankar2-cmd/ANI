import json
import redis
from app.core.redis_client import redis_client, IS_REDIS_AVAILABLE

# =================================================
# SEARCH CACHE
# =================================================

def get_search_cache(query: str):
    if not IS_REDIS_AVAILABLE:
        print(f"[CACHE BYPASS] Redis down. Cache miss: search:{query}")
        return None
    key = f"search:{query}"
    try:
        data = redis_client.get(key)
        if data:
            print(f"[CACHE HIT] {key}")
            return json.loads(data)
    except (redis.ConnectionError, redis.TimeoutError) as e:
        print(f"[CACHE ERROR] Redis connection failed: {e}")

    print(f"[CACHE MISS] {key}")
    return None


<<<<<<< HEAD
def set_search_cache(query: str, results, ttl=600):
=======
def set_search_cache(query: str, results, ttl=3600):
    if not IS_REDIS_AVAILABLE:
        return
>>>>>>> 096b0dbbe28c21497792f401cb8b8d2cd070f766
    key = f"search:{query}"
    try:
        redis_client.setex(key, ttl, json.dumps(results))
    except (redis.ConnectionError, redis.TimeoutError) as e:
        print(f"[CACHE ERROR] Redis connection failed: {e}")


# =================================================
# AUTOCOMPLETE CACHE
# =================================================

def get_auto_cache(query: str):
    if not IS_REDIS_AVAILABLE:
        print(f"[CACHE BYPASS] Redis down. Cache miss: auto:{query}")
        return None
    key = f"auto:{query}"
    try:
        data = redis_client.get(key)
        if data:
            print(f"[CACHE HIT] {key}")
            return json.loads(data)
    except (redis.ConnectionError, redis.TimeoutError) as e:
        print(f"[CACHE ERROR] Redis connection failed: {e}")

    print(f"[CACHE MISS] {key}")
    return None


<<<<<<< HEAD
def set_auto_cache(query: str, results, ttl=600):
=======
def set_auto_cache(query: str, results, ttl=3600):
    if not IS_REDIS_AVAILABLE:
        return
>>>>>>> 096b0dbbe28c21497792f401cb8b8d2cd070f766
    key = f"auto:{query}"
    try:
        redis_client.setex(key, ttl, json.dumps(results))
    except (redis.ConnectionError, redis.TimeoutError) as e:
        print(f"[CACHE ERROR] Redis connection failed: {e}")


# =================================================
# OPTIONAL HELPERS
# =================================================
# =================================================
# RECOMMENDATION CACHE
# =================================================

def get_recommendation_cache(uid: int, top_k: int):
    if not IS_REDIS_AVAILABLE:
        return None
    key = f"recommend:{uid}:{top_k}"
    try:
        data = redis_client.get(key)
        if data:
            print(f"[CACHE HIT] {key}")
            return json.loads(data)
    except (redis.ConnectionError, redis.TimeoutError) as e:
        print(f"[CACHE ERROR] Redis connection failed: {e}")

    print(f"[CACHE MISS] {key}")
    return None


def set_recommendation_cache(
    uid: int,
    top_k: int,
    results,
    ttl=3600
):
    if not IS_REDIS_AVAILABLE:
        return
    key = f"recommend:{uid}:{top_k}"
    try:
        redis_client.setex(
            key,
            ttl,
            json.dumps(results)
        )
    except (redis.ConnectionError, redis.TimeoutError) as e:
        print(f"[CACHE ERROR] Redis connection failed: {e}")


<<<<<<< HEAD

# =================================================
# TRENDING CACHE (Global - same for all users)
# =================================================

def get_trending_cache(limit: int):
    key = 'trending:global'
    data = redis_client.get(key)

    if data:
        print(f'[CACHE HIT] {key}')
        return json.loads(data)

    print(f'[CACHE MISS] {key}')
    return None


def set_trending_cache(limit: int, results, ttl=3600):  # 1 day
    key = f'trending:{limit}'
    redis_client.setex(key, ttl, json.dumps(results))


# =================================================
# TOP-RATED CACHE (Global - same for all users)
# =================================================

def get_top_rated_cache(limit: int):
    key = f'top-rated:{limit}'
    data = redis_client.get(key)

    if data:
        print(f'[CACHE HIT] {key}')
        return json.loads(data)

    print(f'[CACHE MISS] {key}')
    return None


def set_top_rated_cache(limit: int, results, ttl=3600):  # 1 day
    key = f'top-rated:{limit}'
    redis_client.setex(key, ttl, json.dumps(results))


# =================================================
# FORGED-FOR-YOU CACHE (Keyed by genres)
# =================================================

def get_forged_cache(genres: list, limit: int):
    # Sort genres to create consistent key regardless of order
    genres_key = ','.join(sorted(genres))
    key = f'forged:{genres_key}:{limit}'
    data = redis_client.get(key)

    if data:
        print(f'[CACHE HIT] {key}')
        return json.loads(data)

    print(f'[CACHE MISS] {key}')
    return None


def set_forged_cache(genres: list, limit: int, results, ttl=86400):  # 1 day
    genres_key = ','.join(sorted(genres))
    key = f'forged:{genres_key}:{limit}'
    redis_client.setex(key, ttl, json.dumps(results))
=======
def delete_cache(key: str):
    if not IS_REDIS_AVAILABLE:
        return
    try:
        redis_client.delete(key)
    except (redis.ConnectionError, redis.TimeoutError) as e:
        print(f"[CACHE ERROR] Redis connection failed: {e}")


def flush_all_cache():
    if not IS_REDIS_AVAILABLE:
        return
    try:
        redis_client.flushdb()
    except (redis.ConnectionError, redis.TimeoutError) as e:
        print(f"[CACHE ERROR] Redis connection failed: {e}")
>>>>>>> 096b0dbbe28c21497792f401cb8b8d2cd070f766
