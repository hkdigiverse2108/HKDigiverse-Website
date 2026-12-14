from fastapi import APIRouter, Cookie, Depends, Request, Response
from ..schemas.auth import LoginRequest, PasswordChangeRequest, ProfileUpdateRequest
from ..services.auth_service import (
    authenticate_admin,
    change_admin_password,
    refresh_session,
    revoke_user_session,
    update_admin_profile,
)
from ..utils.security import get_current_admin

router = APIRouter(prefix="/auth", tags=["Auth"])


@router.post("/login")
async def login(payload: LoginRequest, response: Response, request: Request):
    return await authenticate_admin(payload.email, payload.password, response, request)


@router.post("/refresh")
async def refresh_token(hk_refresh_token: str | None = Cookie(default=None)):
    return await refresh_session(hk_refresh_token)


@router.post("/logout")
async def logout(
    response: Response,
    hk_refresh_token: str | None = Cookie(default=None),
    current_user: dict = Depends(get_current_admin),
):
    return await revoke_user_session(response, hk_refresh_token, current_user)


@router.get("/me")
async def get_me(current_user: dict = Depends(get_current_admin)):
    return current_user


@router.put("/profile")
async def update_profile(
    payload: ProfileUpdateRequest,
    current_user: dict = Depends(get_current_admin),
):
    return await update_admin_profile(current_user, payload.name, payload.email)


@router.put("/password")
async def update_password(
    payload: PasswordChangeRequest,
    current_user: dict = Depends(get_current_admin),
):
    return await change_admin_password(current_user, payload.old_password, payload.new_password)
