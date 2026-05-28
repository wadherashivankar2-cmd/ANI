import redis
import os

# -----------------------------
# REDIS CONNECTION INSTANCE
# -----------------------------

redis_client = redis.Redis(
    host=os.getenv("REDIS_HOST", "localhost"),
    port=int(os.getenv("REDIS_PORT", 6379)),
    password=os.getenv("REDIS_PASSWORD", None),
    decode_responses=True,
    socket_timeout=0.5,
    socket_connect_timeout=0.5,
    retry_on_timeout=False
)

# -----------------------------
# FAST CONNECTION DETECT
# -----------------------------

IS_REDIS_AVAILABLE = False

try:
    redis_client.ping()
    IS_REDIS_AVAILABLE = True
    print("Redis connected successfully! Caching active.")
except Exception as e:
    IS_REDIS_AVAILABLE = False
    print(f"Redis is unavailable: {e}. Falling back to in-memory/direct database.")

def test_redis_connection():
    return IS_REDIS_AVAILABLE