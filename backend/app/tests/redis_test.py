from app.core.redis_client import test_redis_connection
from app.core.redis_client import redis_client

print("Redis Connected:", test_redis_connection())

redis_client.set("test_key", "hello")
print(redis_client.get("test_key"))