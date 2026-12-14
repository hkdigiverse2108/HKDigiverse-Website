from bson import ObjectId
from ..database.mongo import get_db
from ..models.admin import USERS_COLLECTION


class AdminRepository:
    async def find_active_by_email(self, email: str) -> dict | None:
        db = get_db()
        return await db[USERS_COLLECTION].find_one({"email": email.lower().strip(), "is_active": True})

    async def find_active_by_id(self, user_id: str) -> dict | None:
        db = get_db()
        return await db[USERS_COLLECTION].find_one({"_id": ObjectId(user_id), "is_active": True})

    async def email_exists_for_other(self, email: str, exclude_user_id: str) -> bool:
        db = get_db()
        existing = await db[USERS_COLLECTION].find_one(
            {"email": email.lower().strip(), "_id": {"$ne": ObjectId(exclude_user_id)}}
        )
        return existing is not None

    async def update_by_id(self, user_id: str, fields: dict) -> bool:
        db = get_db()
        res = await db[USERS_COLLECTION].update_one({"_id": ObjectId(user_id)}, {"$set": fields})
        return res.matched_count > 0


admin_repo = AdminRepository()
