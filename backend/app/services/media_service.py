import os
import uuid
from datetime import datetime, timezone
from pathlib import Path
from fastapi import HTTPException, UploadFile

from ..repository.media_repository import media_repo
from ..utils.validators import safe_folder_name

UPLOADS_ROOT = Path(__file__).resolve().parents[2] / "uploads"


async def fetch_media(folder: str = "") -> dict:
    clean_folder = safe_folder_name(folder) if folder else ""
    items = await media_repo.list_files(clean_folder)
    return {"items": items}


async def save_uploaded_media(folder: str, files: list[UploadFile]) -> dict:
    safe_dir = safe_folder_name(folder)
    target_dir = UPLOADS_ROOT / safe_dir
    target_dir.mkdir(parents=True, exist_ok=True)

    uploaded = []
    for f in files:
        ext = Path(f.filename or "image.png").suffix.lower() or ".png"
        safe_name = f"{uuid.uuid4().hex[:12]}{ext}"
        dest = target_dir / safe_name
        content = await f.read()
        dest.write_bytes(content)

        doc = await media_repo.create(
            {
                "folder": safe_dir,
                "filename": f.filename or safe_name,
                "storedName": safe_name,
                "url": f"/uploads/{safe_dir}/{safe_name}",
                "size": len(content),
                "createdAt": datetime.now(timezone.utc).isoformat(),
            }
        )
        uploaded.append(doc)

    return {"uploaded": uploaded}


async def remove_media(media_id: str) -> dict:
    doc = await media_repo.find_by_id(media_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Media not found")

    file_path = UPLOADS_ROOT / doc["folder"] / doc["storedName"]
    if file_path.exists():
        os.remove(file_path)

    await media_repo.delete_by_id(media_id)
    return {"status": "deleted"}
