import json
import time
from app.core.redis_client import redis_client

# =================================================
# L1 IN-MEMORY CACHE (To decrease Redis L2 calls)
# =================================================
_l1_cache = {}

def _get_l1(key: str):
    if key in _l1_cache:
        val, expiry = _l1_cache[key]
        if time.time() < expiry:
            print(f"[L1 CACHE HIT] {key}")
            return val
        else:
            del _l1_cache[key]
    return None

def _set_l1(key: str, val, ttl: int):
    
    l1_ttl = min(ttl, 60)
    _l1_cache[key] = (val, time.time() + l1_ttl)


# =================================================
# SEARCH CACHE
# =================================================

def get_search_cache(query: str):
    key = f"search:{query}"
    
    # Check L1 first
    l1_data = _get_l1(key)
    if l1_data is not None:
        return l1_data

    try:
        data = redis_client.get(key)
        if data:
            print(f"[CACHE HIT] {key}")
            parsed = json.loads(data)
            _set_l1(key, parsed, 600)
            return parsed
    except Exception as e:
        print(f"[CACHE ERROR] Redis connection failed during get: {e}")

    print(f"[CACHE MISS] {key}")
    return None


def set_search_cache(query: str, results, ttl=600):
    key = f"search:{query}"
    _set_l1(key, results, ttl)
    try:
        redis_client.setex(key, ttl, json.dumps(results))
    except Exception as e:
        print(f"[CACHE ERROR] Redis connection failed during set: {e}")


# =================================================
# AUTOCOMPLETE CACHE
# =================================================

def get_auto_cache(query: str):
    key = f"auto:{query}"
    
    # Check L1 first
    l1_data = _get_l1(key)
    if l1_data is not None:
        return l1_data

    try:
        data = redis_client.get(key)
        if data:
            print(f"[CACHE HIT] {key}")
            parsed = json.loads(data)
            _set_l1(key, parsed, 600)
            return parsed
    except Exception as e:
        print(f"[CACHE ERROR] Redis connection failed during get: {e}")

    print(f"[CACHE MISS] {key}")
    return None


def set_auto_cache(query: str, results, ttl=600):
    key = f"auto:{query}"
    _set_l1(key, results, ttl)
    try:
        redis_client.setex(key, ttl, json.dumps(results))
    except Exception as e:
        print(f"[CACHE ERROR] Redis connection failed during set: {e}")


# =================================================
# RECOMMENDATION CACHE
# =================================================

def get_recommendation_cache(uid: int, top_k: int):
    key = f"recommend:{uid}:{top_k}"
    
    # Check L1 first
    l1_data = _get_l1(key)
    if l1_data is not None:
        return l1_data

    try:
        data = redis_client.get(key)
        if data:
            print(f"[CACHE HIT] {key}")
            parsed = json.loads(data)
            _set_l1(key, parsed, 3600)
            return parsed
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
    _set_l1(key, results, ttl)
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
    
    # Check L1 first
    l1_data = _get_l1(key)
    if l1_data is not None:
        return l1_data

    try:
        data = redis_client.get(key)
        if data:
            print(f'[CACHE HIT] {key}')
            parsed = json.loads(data)
            _set_l1(key, parsed, 3600)
            return parsed
    except Exception as e:
        print(f"[CACHE ERROR] Redis connection failed during get: {e}")

    print(f'[CACHE MISS] {key}')
    return None


def set_trending_cache(limit: int, results, ttl=3600):
    key = f'trending:{limit}'
    _set_l1(key, results, ttl)
    try:
        redis_client.setex(key, ttl, json.dumps(results))
    except Exception as e:
        print(f"[CACHE ERROR] Redis connection failed during set: {e}")


# =================================================
# TOP-RATED CACHE (Global - same for all users)
# =================================================

def get_top_rated_cache(limit: int):
    key = f'top-rated:{limit}'
    
    # Check L1 first
    l1_data = _get_l1(key)
    if l1_data is not None:
        return l1_data

    try:
        data = redis_client.get(key)
        if data:
            print(f'[CACHE HIT] {key}')
            parsed = json.loads(data)
            _set_l1(key, parsed, 86400)
            return parsed
    except Exception as e:
        print(f"[CACHE ERROR] Redis connection failed during get: {e}")

    print(f'[CACHE MISS] {key}')
    return None


def set_top_rated_cache(limit: int, results, ttl=3600):
    key = f'top-rated:{limit}'
    _set_l1(key, results, ttl)
    try:
        redis_client.setex(key, ttl, json.dumps(results))
    except Exception as e:
        print(f"[CACHE ERROR] Redis connection failed during set: {e}")


# =================================================
# FORGED-FOR-YOU CACHE (Keyed by genres)
# =================================================

def get_forged_cache(genres: list, limit: int):
    genres_key = ','.join(sorted(genres))
    key = f'forged:{genres_key}:{limit}'
    
    # Check L1 first
    l1_data = _get_l1(key)
    if l1_data is not None:
        return l1_data

    try:
        data = redis_client.get(key)
        if data:
            print(f'[CACHE HIT] {key}')
            parsed = json.loads(data)
            _set_l1(key, parsed, 86400)
            return parsed
    except Exception as e:
        print(f"[CACHE ERROR] Redis connection failed during get: {e}")

    print(f'[CACHE MISS] {key}')
    return None


def set_forged_cache(genres: list, limit: int, results, ttl=86400):
    genres_key = ','.join(sorted(genres))
    key = f'forged:{genres_key}:{limit}'
    _set_l1(key, results, ttl)
    try:
        redis_client.setex(key, ttl, json.dumps(results))
    except Exception as e:
        print(f"[CACHE ERROR] Redis connection failed during set: {e}")
