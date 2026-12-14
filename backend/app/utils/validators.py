import re
from typing import Any
from fastapi import HTTPException

ALLOWED_FOLDERS = {"settings", "about", "services", "clients", "blogs", "reels", "team"}


def reject_base64(value: Any) -> None:
    """Reject any base64 image strings from being stored in MongoDB."""
    if isinstance(value, str) and value.strip().startswith("data:image/"):
        raise HTTPException(status_code=400, detail="Base64 images are not allowed. Use /media/upload.")
    if isinstance(value, dict):
        for v in value.values():
            reject_base64(v)
    elif isinstance(value, list):
        for item in value:
            reject_base64(item)


def safe_folder_name(folder: str) -> str:
    clean = re.sub(r"[^a-z0-9_-]", "", (folder or "").lower())
    return clean if clean in ALLOWED_FOLDERS else "about"
