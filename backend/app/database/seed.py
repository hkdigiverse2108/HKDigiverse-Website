from datetime import datetime, timezone
from pathlib import Path

from ..config import get_settings
from ..utils.security import hash_password
from ..models.cms import DEFAULT_CMS_DOC
from .mongo import get_db
from .redis_cache import redis_service


ASSET_TO_UPLOAD_MAP = {
    "/assets/logo-header.png": "/uploads/settings/logo-header.png",
    "/assets/logo-footer.png": "/uploads/settings/logo-footer.png",
    "/assets/about-founder.jpg": "/uploads/about/about-founder.jpg",
    "/assets/about-team.jpg": "/uploads/about/about-team.jpg",
    "/assets/about-office.jpg": "/uploads/about/about-office.jpg",
    "/assets/blog-seo.jpg": "/uploads/blogs/blog-seo.jpg",
    "/assets/blog-marketing.jpg": "/uploads/blogs/blog-marketing.jpg",
    "/assets/blog-ai.jpg": "/uploads/blogs/blog-ai.jpg",
}


def _rewrite_asset_paths(node):
    if isinstance(node, str):
        if node in ASSET_TO_UPLOAD_MAP:
            return ASSET_TO_UPLOAD_MAP[node], True
        if node.startswith("/assets/clients/"):
            return node.replace("/assets/clients/", "/uploads/clients/", 1), True
        if node.startswith("/assets/reels/"):
            return node.replace("/assets/reels/", "/uploads/reels/", 1), True
        return node, False
    if isinstance(node, list):
        changed = False
        new_list = []
        for item in node:
            val, c = _rewrite_asset_paths(item)
            changed = changed or c
            new_list.append(val)
        return new_list, changed
    if isinstance(node, dict):
        changed = False
        new_dict = {}
        for k, v in node.items():
            val, c = _rewrite_asset_paths(v)
            changed = changed or c
            new_dict[k] = val
        return new_dict, changed
    return node, False


async def bootstrap_admin_user() -> None:
    settings = get_settings()
    db = get_db()
    email = settings.ADMIN_BOOTSTRAP_EMAIL.lower().strip()
    existing = await db["users"].find_one({"email": email})
    if not existing:
        await db["users"].insert_one(
            {
                "email": email,
                "name": "Pramit Mangukiya",
                "role": "admin",
                "is_active": True,
                "password_hash": hash_password(settings.ADMIN_BOOTSTRAP_PASSWORD),
            }
        )


async def bootstrap_cms_content() -> None:
    db = get_db()
    existing = await db["site_content"].find_one({"_id": "main"})
    if not existing:
        await db["site_content"].insert_one(DEFAULT_CMS_DOC)
        await redis_service.delete("cms:bootstrap")
        return

    migrated, changed = _rewrite_asset_paths(existing)
    if changed:
        await db["site_content"].replace_one({"_id": "main"}, migrated)
        await redis_service.delete("cms:bootstrap")


async def bootstrap_media_library() -> None:
    db = get_db()
    uploads_root = Path(__file__).resolve().parents[2] / "uploads"
    if not uploads_root.exists():
        return

    now_iso = datetime.now(timezone.utc).isoformat()
    for folder_dir in sorted(uploads_root.iterdir()):
        if not folder_dir.is_dir():
            continue
        folder = folder_dir.name
        for file_path in sorted(folder_dir.iterdir()):
            if not file_path.is_file():
                continue
            url = f"/uploads/{folder}/{file_path.name}"
            existing = await db["media"].find_one({"url": url})
            if not existing:
                await db["media"].insert_one(
                    {
                        "folder": folder,
                        "filename": file_path.name,
                        "storedName": file_path.name,
                        "url": url,
                        "size": file_path.stat().st_size,
                        "createdAt": now_iso,
                    }
                )
