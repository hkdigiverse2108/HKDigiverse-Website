from typing import Any
from fastapi import APIRouter, Depends
from ..schemas.lead import LeadCreate, RemarkCreate
from ..services.lead_service import add_lead_remark, create_new_lead, get_all_leads, modify_lead, remove_lead
from ..utils.security import get_current_admin

router = APIRouter(prefix="/leads", tags=["Leads"], dependencies=[Depends(get_current_admin)])


@router.get("")
async def list_leads():
    return await get_all_leads()


@router.post("")
async def create_lead_admin(payload: LeadCreate):
    return await create_new_lead(payload.model_dump())


@router.patch("/{lead_id}")
async def update_lead(lead_id: str, payload: dict[str, Any]):
    return await modify_lead(lead_id, payload)


@router.post("/{lead_id}/remarks")
async def post_lead_remark(lead_id: str, payload: RemarkCreate, current_admin=Depends(get_current_admin)):
    author = current_admin.get("name") or current_admin.get("email") or "Admin"
    return await add_lead_remark(lead_id, payload.text, payload.status, author)


@router.delete("/{lead_id}")
async def delete_lead(lead_id: str):
    return await remove_lead(lead_id)
