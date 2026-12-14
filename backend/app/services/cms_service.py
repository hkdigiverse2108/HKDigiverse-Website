from typing import Any
from ..repository.cms_repository import cms_repo
from ..utils.validators import reject_base64


async def fetch_public_bootstrap() -> dict[str, Any]:
    return await cms_repo.get_bootstrap()


async def update_cms_section(fields: dict[str, Any]) -> dict[str, str]:
    reject_base64(fields)
    await cms_repo.update_fields(fields)
    return {"status": "updated"}
