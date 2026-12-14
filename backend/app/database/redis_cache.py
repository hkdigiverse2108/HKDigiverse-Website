import json
from typing import Any
import redis.asyncio as aioredis
from ..config import get_settings


class RedisCacheService:
    """Common reusable Redis helper for CRUD caching and JWT session management."""

    def __init__(self) -> None:
        self._client: aioredis.Redis | None = None

    async def connect(self) -> aioredis.Redis | None:
        if self._client is None:
            settings = get_settings()
            try:
                self._client = aioredis.from_url(settings.REDIS_URL, decode_responses=True)
                await self._client.ping()
            except Exception:
                self._client = None
        return self._client

    async def close(self) -> None:
        if self._client is not None:
            await self._client.aclose()
            self._client = None

    async def get_json(self, key: str) -> Any | None:
        client = await self.connect()
        if not client:
            return None
        try:
            raw = await client.get(key)
            return json.loads(raw) if raw else None
        except Exception:
            return None

    async def set_json(self, key: str, value: Any, ttl_seconds: int | None = None) -> bool:
        client = await self.connect()
        if not client:
            return False
        settings = get_settings()
        ttl = ttl_seconds if ttl_seconds is not None else settings.REDIS_TTL_SECONDS
        try:
            await client.set(key, json.dumps(value, default=str), ex=ttl)
            return True
        except Exception:
            return False

    async def delete_key(self, key: str) -> bool:
        client = await self.connect()
        if not client:
            return False
        try:
            await client.delete(key)
            return True
        except Exception:
            return False

    async def register_session(self, user_id: str, jti: str, ttl_seconds: int) -> None:
        await self.set_json(f"session:{user_id}:{jti}", {"active": True}, ttl_seconds=ttl_seconds)

    async def is_session_active(self, user_id: str, jti: str) -> bool:
        client = await self.connect()
        if not client:
            return True
        data = await self.get_json(f"session:{user_id}:{jti}")
        return bool(data and data.get("active"))

    async def revoke_session(self, user_id: str, jti: str) -> None:
        await self.delete_key(f"session:{user_id}:{jti}")


redis_service = RedisCacheService()
