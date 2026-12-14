from typing import Any
from bson import ObjectId
from ..database.mongo import get_db
from ..models.lead import LEADS_COLLECTION


class LeadRepository:
    async def create(self, doc: dict[str, Any]) -> dict[str, Any]:
        db = get_db()
        res = await db[LEADS_COLLECTION].insert_one(doc)
        doc["id"] = str(res.inserted_id)
        doc.pop("_id", None)
        return doc

    async def list_all(self) -> list[dict[str, Any]]:
        db = get_db()
        cursor = db[LEADS_COLLECTION].find().sort("createdAt", -1)
        items = []
        async for doc in cursor:
            doc["id"] = str(doc.pop("_id"))
            items.append(doc)
        return items

    async def update_by_id(self, lead_id: str, payload: dict[str, Any]) -> bool:
        db = get_db()
        res = await db[LEADS_COLLECTION].update_one({"_id": ObjectId(lead_id)}, {"$set": payload})
        return res.matched_count > 0

    async def delete_by_id(self, lead_id: str) -> bool:
        db = get_db()
        res = await db[LEADS_COLLECTION].delete_one({"_id": ObjectId(lead_id)})
        return res.deleted_count > 0


lead_repo = LeadRepository()
