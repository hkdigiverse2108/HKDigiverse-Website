from fastapi import APIRouter, Depends, File, Form, UploadFile
from ..services.media_service import fetch_media, remove_media, save_uploaded_media
from ..utils.security import get_current_admin

router = APIRouter(prefix="/media", tags=["Media"], dependencies=[Depends(get_current_admin)])


@router.get("")
async def list_media(folder: str = ""):
    return await fetch_media(folder)


@router.post("/upload")
async def upload_media(
    folder: str = Form("about"),
    files: list[UploadFile] = File(...),
):
    return await save_uploaded_media(folder, files)


@router.delete("/{media_id}")
async def delete_media(media_id: str):
    return await remove_media(media_id)
