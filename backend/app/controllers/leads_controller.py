from typing import Any
from fastapi import APIRouter, Depends
from ..services.lead_service import get_all_leads, modify_lead, remove_lead
from ..utils.security import get_current_admin

router = APIRouter(prefix="/leads", tags=["Leads"], dependencies=[Depends(get_current_admin)])


@router.get("")
async def list_leads():
    return await get_all_leads()


@router.patch("/{lead_id}")
async def update_lead(lead_id: str, payload: dict[str, Any]):
    return await modify_lead(lead_id, payload)


@router.delete("/{lead_id}")
async def delete_lead(lead_id: str):
    return await remove_lead(lead_id)
