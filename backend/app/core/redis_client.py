import redis
import os

# -----------------------------
# REDIS CONNECTION INSTANCE
# -----------------------------

redis_client = redis.Redis(
    host=os.getenv("REDIS_HOST", "localhost"),
    port=int(os.getenv("REDIS_PORT", 6379)),
    decode_responses=True
)

# -----------------------------
# TEST CONNECTION FUNCTION
# -----------------------------

def test_redis_connection():
    try:
        return redis_client.ping()
    except Exception as e:
        print("Redis connection failed:", e)
        return False