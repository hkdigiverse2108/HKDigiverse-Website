from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase
from ..config import get_settings

_client: AsyncIOMotorClient | None = None


def get_mongo_client() -> AsyncIOMotorClient:
    global _client
    if _client is None:
        settings = get_settings()
        _client = AsyncIOMotorClient(settings.MONGODB_URL, serverSelectionTimeoutMS=8000)
    return _client


def get_db() -> AsyncIOMotorDatabase:
    settings = get_settings()
    return get_mongo_client()[settings.MONGODB_DB_NAME]


async def ping_db() -> bool:
    client = get_mongo_client()
    res = await client.admin.command("ping")
    return bool(res.get("ok"))


async def close_mongo_client() -> None:
    global _client
    if _client is not None:
        _client.close()
        _client = None
