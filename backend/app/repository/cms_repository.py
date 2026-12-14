from typing import Any
from ..database.mongo import get_db
from ..database.redis_cache import redis_service
from ..models.cms import CMS_COLLECTION, CMS_DOC_ID

BOOTSTRAP_CACHE_KEY = "cms:bootstrap"


class CmsRepository:
    async def get_bootstrap(self) -> dict[str, Any]:
        cached = await redis_service.get_json(BOOTSTRAP_CACHE_KEY)
        if cached:
            return cached

        db = get_db()
        doc = await db[CMS_COLLECTION].find_one({"_id": CMS_DOC_ID})
        if not doc:
            return {}
        doc.pop("_id", None)
        await redis_service.set_json(BOOTSTRAP_CACHE_KEY, doc)
        return doc

    async def update_fields(self, fields: dict[str, Any]) -> None:
        db = get_db()
        await db[CMS_COLLECTION].update_one({"_id": CMS_DOC_ID}, {"$set": fields}, upsert=True)
        await redis_service.delete_key(BOOTSTRAP_CACHE_KEY)


cms_repo = CmsRepository()
