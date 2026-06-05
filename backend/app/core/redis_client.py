import redis
import os

# redis_client = redis.from_url(
#     os.getenv("REDIS_URL"),
#     decode_responses=True
# )
redis_client = redis.Redis(
    host=os.getenv("REDIS_HOST", "localhost"), 
    port=int(os.getenv("REDIS_PORT", 6379)),
    password=os.getenv("REDIS_PASSWORD", None), 
    socket_connect_timeout=1.0,
    socket_timeout=1.0,
    retry=None,
    decode_responses=True )

def test_redis_connection():
    try:
        redis_client.ping()
        print("Redis connected successfully!")
        return True
    except redis.ConnectionError as e:
        print("Redis connection failed:", e)
        return False
