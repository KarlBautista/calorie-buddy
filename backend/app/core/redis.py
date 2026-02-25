"""
Redis connection setup.

How Redis works in your app:
- Redis stores data as key-value pairs in memory (RAM)
- Keys are strings, values can be strings, numbers, lists, hashes, etc.
- You can set TTL (Time To Live) — data auto-deletes after X seconds
- Database 1 is used to isolate from your VRP project (which uses db 0)

Common operations:
- redis.set("key", "value", ex=300)  → store value, expire in 300 seconds
- redis.get("key")                   → get value (returns None if expired/missing)
- redis.delete("key")               → remove a key
- redis.exists("key")               → check if key exists (returns 0 or 1)

Why Redis for caching?
- PostgreSQL reads take ~2-10ms (disk + network)
- Redis reads take ~0.1ms (memory only)
- Analytics queries do SUM/GROUP BY on thousands of rows → slow
- Cache the result in Redis → instant for the next 5 minutes
"""

import redis
from app.core.config import settings

# Create a Redis connection pool
# A pool reuses connections instead of creating new ones for each request
redis_client = redis.Redis.from_url(
    settings.REDIS_URL,
    decode_responses=True,  # Return strings instead of bytes
)


def get_redis() -> redis.Redis:
    """Dependency for injecting Redis into endpoints.
    
    Usage in endpoints:
        def my_endpoint(cache: redis.Redis = Depends(get_redis)):
            cached = cache.get("my_key")
    """
    return redis_client