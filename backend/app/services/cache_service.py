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


def set_search_cache(query: str, results, ttl=3600):
    if not IS_REDIS_AVAILABLE:
        return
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


def set_auto_cache(query: str, results, ttl=3600):
    if not IS_REDIS_AVAILABLE:
        return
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