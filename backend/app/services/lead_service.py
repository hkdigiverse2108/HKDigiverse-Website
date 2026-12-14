from datetime import datetime, timezone
from typing import Any
from fastapi import HTTPException
from ..repository.lead_repository import lead_repo


async def create_new_lead(doc: dict[str, Any]) -> dict[str, Any]:
    doc.update(
        {
            "status": "New Lead",
            "businessCategory": "",
            "quotation": "",
            "lostReason": "",
            "nextFollowupDate": "",
            "followupDone": False,
            "meetDate": "",
            "meetTime": "11:00",
            "meetDone": False,
            "notes": "",
            "createdAt": datetime.now(timezone.utc).isoformat(),
        }
    )
    lead = await lead_repo.create(doc)
    return {"status": "ok", "lead": lead}


async def get_all_leads() -> dict[str, Any]:
    return {"items": await lead_repo.list_all()}


async def modify_lead(lead_id: str, payload: dict[str, Any]) -> dict[str, str]:
    payload.pop("id", None)
    payload.pop("_id", None)
    updated = await lead_repo.update_by_id(lead_id, payload)
    if not updated:
        raise HTTPException(status_code=404, detail="Lead not found")
    return {"status": "updated"}


async def remove_lead(lead_id: str) -> dict[str, str]:
    deleted = await lead_repo.delete_by_id(lead_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Lead not found")
    return {"status": "deleted"}
