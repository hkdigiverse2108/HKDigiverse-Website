from fastapi import APIRouter
from ..schemas.lead import LeadCreate
from ..services.cms_service import fetch_public_bootstrap
from ..services.lead_service import create_new_lead

router = APIRouter(tags=["Public"])


@router.get("/public/bootstrap")
async def get_public_bootstrap():
    return await fetch_public_bootstrap()


@router.post("/leads")
async def create_lead(payload: LeadCreate):
    return await create_new_lead(payload.model_dump())
