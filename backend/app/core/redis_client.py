import redis
import os

# redis_client = redis.from_url(
#     os.getenv("REDIS_URL"),
#     decode_responses=True
# )
redis_client = redis.Redis(
    host=os.getenv("REDIS_HOST", "localhost"), 
    port=int(os.getenv("REDIS_PORT", 6379)),
<<<<<<< HEAD
    password=os.getenv("REDIS_PASSWORD", None), 
    decode_responses=True )
=======
    password=os.getenv("REDIS_PASSWORD", None),
    decode_responses=True,
    socket_timeout=0.5,
    socket_connect_timeout=0.5,
    retry_on_timeout=False
)

# -----------------------------
# FAST CONNECTION DETECT
# -----------------------------
>>>>>>> 096b0dbbe28c21497792f401cb8b8d2cd070f766

IS_REDIS_AVAILABLE = False

try:
    redis_client.ping()
    IS_REDIS_AVAILABLE = True
    print("Redis connected successfully! Caching active.")
except Exception as e:
    IS_REDIS_AVAILABLE = False
    print(f"Redis is unavailable: {e}. Falling back to in-memory/direct database.")

def test_redis_connection():
<<<<<<< HEAD
    try:
        redis_client.ping()
        print("Redis connected successfully!")
        return True
    except redis.ConnectionError as e:
        print("Redis connection failed:", e)
        return False
=======
    return IS_REDIS_AVAILABLE
>>>>>>> 096b0dbbe28c21497792f401cb8b8d2cd070f766
