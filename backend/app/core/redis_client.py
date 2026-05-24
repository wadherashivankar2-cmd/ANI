import redis
import os

# -----------------------------
# REDIS CONNECTION INSTANCE
# -----------------------------

redis_client = redis.Redis(
    host=os.getenv("REDIS_HOST", "localhost"),
    port=int(os.getenv("REDIS_PORT", 6379)),
    password=os.getenv("REDIS_PASSWORD", None),
    decode_responses=True
)

# -----------------------------
# TEST CONNECTION FUNCTION
# -----------------------------

def test_redis_connection():
    try:
        redis_client.ping()
        print("Redis connected successfully!")
        return True

    except redis.ConnectionError as e:
        print("Redis connection failed:", e)
        return False

# REDIS_HOST=xxxxx.upstash.io
# REDIS_PORT=6379
# REDIS_PASSWORD=yourpassword when using Upstash