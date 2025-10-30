import redis.asyncio as redis

from app.core.config import settings


class CacheService:
    """Redis cache service for likes and reposts."""

    def __init__(self):
        self.redis = redis.from_url(settings.redis_url)

    async def get_like_count(self, post_id: int) -> int:
        """Get like count from Redis."""
        try:
            key = f"post:{post_id}:likes"
            count = await self.redis.get(key)
            return int(count) if count else 0
        except Exception:
            return 0

    async def get_repost_count(self, post_id: int) -> int:
        """Get repost count from Redis."""
        try:
            key = f"post:{post_id}:reposts"
            count = await self.redis.get(key)
            return int(count) if count else 0
        except Exception:
            return 0

    async def increment_like(self, post_id: int) -> int:
        """Increment like count in Redis."""
        try:
            key = f"post:{post_id}:likes"
            return await self.redis.incr(key)
        except Exception:
            return 0

    async def decrement_like(self, post_id: int) -> int:
        """Decrement like count in Redis."""
        try:
            key = f"post:{post_id}:likes"
            return await self.redis.decr(key)
        except Exception:
            return 0

    async def increment_repost(self, post_id: int) -> int:
        """Increment repost count in Redis."""
        try:
            key = f"post:{post_id}:reposts"
            return await self.redis.incr(key)
        except Exception:
            return 0

    async def decrement_repost(self, post_id: int) -> int:
        """Decrement repost count in Redis."""
        try:
            key = f"post:{post_id}:reposts"
            return await self.redis.decr(key)
        except Exception:
            return 0

    async def close(self):
        """Close Redis connection."""
        await self.redis.close()


# Global cache service instance
cache_service = CacheService()