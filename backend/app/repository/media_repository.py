from bson import ObjectId
from ..database.mongo import get_db
from ..models.media import MEDIA_COLLECTION


class MediaRepository:
    async def list_files(self, folder: str = "") -> list[dict]:
        db = get_db()
        query = {"folder": folder} if folder else {}
        cursor = db[MEDIA_COLLECTION].find(query).sort("createdAt", -1)
        items = []
        async for doc in cursor:
            doc["id"] = str(doc.pop("_id"))
            items.append(doc)
        return items

    async def create(self, doc: dict) -> dict:
        db = get_db()
        res = await db[MEDIA_COLLECTION].insert_one(doc)
        doc["id"] = str(res.inserted_id)
        doc.pop("_id", None)
        return doc

    async def find_by_id(self, media_id: str) -> dict | None:
        db = get_db()
        return await db[MEDIA_COLLECTION].find_one({"_id": ObjectId(media_id)})

    async def delete_by_id(self, media_id: str) -> None:
        db = get_db()
        await db[MEDIA_COLLECTION].delete_one({"_id": ObjectId(media_id)})


media_repo = MediaRepository()
