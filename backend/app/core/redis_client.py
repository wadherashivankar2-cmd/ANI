import redis
from app.config import get_settings

settings = get_settings()

redis_client = redis.from_url(
    settings.REDIS_URL,
    socket_connect_timeout=0.5,
    socket_timeout=0.5,
    decode_responses=True
)

def test_redis_connection():
    try:
        redis_client.ping()
        print("Redis connected successfully!")
        return True
    except redis.RedisError as e:
        print("Redis connection failed:", e)
        return False
