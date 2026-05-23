import json
from app.core.redis_client import redis_client

# =================================================
# SEARCH CACHE
# =================================================

def get_search_cache(query: str):
    key = f"search:{query}"
    data = redis_client.get(key)

    if data:
        print(f"[CACHE HIT] {key}")
        return json.loads(data)

    print(f"[CACHE MISS] {key}")
    return None


def set_search_cache(query: str, results, ttl=3600):
    key = f"search:{query}"
    redis_client.setex(key, ttl, json.dumps(results))


# =================================================
# AUTOCOMPLETE CACHE
# =================================================

def get_auto_cache(query: str):
    key = f"auto:{query}"
    data = redis_client.get(key)

    if data:
        print(f"[CACHE HIT] {key}")
        return json.loads(data)

    print(f"[CACHE MISS] {key}")
    return None


def set_auto_cache(query: str, results, ttl=3600):
    key = f"auto:{query}"
    redis_client.setex(key, ttl, json.dumps(results))


# =================================================
# OPTIONAL HELPERS
# =================================================
# =================================================
# RECOMMENDATION CACHE
# =================================================

def get_recommendation_cache(uid: int, top_k: int):
    key = f"recommend:{uid}:{top_k}"

    data = redis_client.get(key)

    if data:
        print(f"[CACHE HIT] {key}")
        return json.loads(data)

    print(f"[CACHE MISS] {key}")
    return None


def set_recommendation_cache(
    uid: int,
    top_k: int,
    results,
    ttl=3600
):
    key = f"recommend:{uid}:{top_k}"

    redis_client.setex(
        key,
        ttl,
        json.dumps(results)
    )



    
def delete_cache(key: str):
    redis_client.delete(key)


def flush_all_cache():
    redis_client.flushdb()