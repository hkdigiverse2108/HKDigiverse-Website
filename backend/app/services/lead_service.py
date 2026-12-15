import uuid
from datetime import datetime, timezone
from typing import Any
from fastapi import HTTPException
from ..repository.lead_repository import lead_repo


async def create_new_lead(doc: dict[str, Any]) -> dict[str, Any]:
    doc.update(
        {
            "status": doc.get("status") or "New Lead",
            "businessCategory": doc.get("businessCategory", ""),
            "quotation": doc.get("quotation", ""),
            "lostReason": doc.get("lostReason", ""),
            "nextFollowupDate": doc.get("nextFollowupDate", ""),
            "followupDone": bool(doc.get("followupDone", False)),
            "meetDate": doc.get("meetDate", ""),
            "meetTime": doc.get("meetTime") or "11:00",
            "meetDone": bool(doc.get("meetDone", False)),
            "notes": doc.get("notes", ""),
            "remarks": doc.get("remarks") if isinstance(doc.get("remarks"), list) else [],
            "createdAt": datetime.now(timezone.utc).isoformat(),
        }
    )
    lead = await lead_repo.create(doc)
    return {"status": "ok", "lead": lead}


async def get_all_leads() -> dict[str, Any]:
    items = await lead_repo.list_all()
    for item in items:
        if "remarks" not in item or not isinstance(item.get("remarks"), list):
            item["remarks"] = []
    return {"items": items}


async def modify_lead(lead_id: str, payload: dict[str, Any]) -> dict[str, str]:
    payload.pop("id", None)
    payload.pop("_id", None)
    updated = await lead_repo.update_by_id(lead_id, payload)
    if not updated:
        raise HTTPException(status_code=404, detail="Lead not found")
    return {"status": "updated"}


async def add_lead_remark(lead_id: str, text: str, status: str = "", author: str = "Admin") -> dict[str, Any]:
    clean_text = (text or "").strip()
    if not clean_text:
        raise HTTPException(status_code=400, detail="Remark text cannot be empty")
    lead = await lead_repo.find_by_id(lead_id)
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")

    existing_remarks = lead.get("remarks") if isinstance(lead.get("remarks"), list) else []
    remark = {
        "id": uuid.uuid4().hex[:10],
        "text": clean_text,
        "status": status or lead.get("status", "New Lead"),
        "author": author,
        "createdAt": datetime.now(timezone.utc).isoformat(),
    }
    next_remarks = [remark, *existing_remarks]
    patch: dict[str, Any] = {"remarks": next_remarks, "notes": clean_text}
    if status and status != lead.get("status"):
        patch["status"] = status
    await lead_repo.update_by_id(lead_id, patch)
    return {"status": "ok", "remark": remark, "remarks": next_remarks}


async def remove_lead(lead_id: str) -> dict[str, str]:
    deleted = await lead_repo.delete_by_id(lead_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Lead not found")
    return {"status": "deleted"}
