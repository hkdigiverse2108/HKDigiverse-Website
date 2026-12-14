from typing import Any
from fastapi import APIRouter, Depends
from ..services.cms_service import update_cms_section
from ..utils.security import get_current_admin

router = APIRouter(prefix="/admin", tags=["CMS"], dependencies=[Depends(get_current_admin)])


@router.put("/settings")
async def update_settings(payload: dict[str, Any]):
    allowed = {k: payload[k] for k in ("config", "hero", "stats", "contact") if k in payload}
    return await update_cms_section(allowed)


@router.put("/logos/reorder")
async def update_logos(payload: dict[str, Any]):
    return await update_cms_section({"logos": payload.get("logos", [])})


@router.put("/services")
async def update_services(payload: dict[str, Any]):
    return await update_cms_section({"services": payload.get("services", [])})


@router.put("/testimonials")
async def update_testimonials(payload: dict[str, Any]):
    return await update_cms_section({"testimonials": payload.get("testimonials", [])})


@router.put("/reels")
async def update_reels(payload: dict[str, Any]):
    return await update_cms_section({"reels": payload.get("reels", [])})


@router.put("/blogs")
async def update_blogs(payload: dict[str, Any]):
    return await update_cms_section({"blogs": payload.get("blogs", [])})


@router.put("/content")
async def update_content(payload: dict[str, Any]):
    allowed = {k: payload[k] for k in ("faqs", "about", "caseStudies") if k in payload}
    return await update_cms_section(allowed)
