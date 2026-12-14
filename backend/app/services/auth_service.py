from datetime import timedelta
from fastapi import HTTPException, Request, Response, status
from jose import JWTError, jwt

from ..config import get_settings
from ..database.redis_cache import redis_service
from ..repository.admin_repository import admin_repo
from ..utils.security import create_token, hash_password, verify_password


async def authenticate_admin(email: str, password: str, response: Response, request: Request) -> dict:
    settings = get_settings()
    client_ip = request.client.host if request.client else "unknown"
    rate_key = f"login_attempts:{client_ip}"
    attempts = await redis_service.get_json(rate_key) or {"count": 0}

    if attempts["count"] >= 10:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Too many login attempts. Try again later.",
        )

    user = await admin_repo.find_active_by_email(email)
    if not user or not verify_password(password, user["password_hash"]):
        attempts["count"] += 1
        await redis_service.set_json(rate_key, attempts, ttl_seconds=300)
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email or password")

    await redis_service.delete_key(rate_key)
    user_id = str(user["_id"])

    access_token, access_jti = create_token(
        user_id,
        settings.JWT_SECRET,
        timedelta(minutes=settings.JWT_ACCESS_EXPIRE_MINUTES),
        "access",
    )
    refresh_token, refresh_jti = create_token(
        user_id,
        settings.JWT_REFRESH_SECRET,
        timedelta(days=settings.JWT_REFRESH_EXPIRE_DAYS),
        "refresh",
    )

    await redis_service.register_session(user_id, access_jti, settings.JWT_ACCESS_EXPIRE_MINUTES * 60)
    await redis_service.register_session(user_id, refresh_jti, settings.JWT_REFRESH_EXPIRE_DAYS * 86400)

    response.set_cookie(
        key="hk_refresh_token",
        value=refresh_token,
        httponly=True,
        secure=settings.COOKIE_SECURE,
        samesite="lax",
        max_age=settings.JWT_REFRESH_EXPIRE_DAYS * 86400,
        path="/",
    )

    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": {
            "id": user_id,
            "email": user["email"],
            "name": user.get("name", "Admin"),
            "role": user.get("role", "admin"),
        },
    }


async def refresh_session(hk_refresh_token: str | None) -> dict:
    if not hk_refresh_token:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Missing refresh token")

    settings = get_settings()
    try:
        payload = jwt.decode(hk_refresh_token, settings.JWT_REFRESH_SECRET, algorithms=["HS256"])
        if payload.get("type") != "refresh":
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid refresh token")
        user_id = payload.get("sub")
        jti = payload.get("jti")
        if not user_id or not jti:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Malformed refresh token")
    except JWTError:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid or expired refresh token")

    if not await redis_service.is_session_active(user_id, jti):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Refresh session revoked")

    user = await admin_repo.find_active_by_id(user_id)
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User inactive")

    access_token, access_jti = create_token(
        user_id,
        settings.JWT_SECRET,
        timedelta(minutes=settings.JWT_ACCESS_EXPIRE_MINUTES),
        "access",
    )
    await redis_service.register_session(user_id, access_jti, settings.JWT_ACCESS_EXPIRE_MINUTES * 60)

    return {"access_token": access_token, "token_type": "bearer"}


async def revoke_user_session(response: Response, hk_refresh_token: str | None, current_user: dict) -> dict:
    await redis_service.revoke_session(current_user["id"], current_user["jti"])
    if hk_refresh_token:
        try:
            settings = get_settings()
            payload = jwt.decode(hk_refresh_token, settings.JWT_REFRESH_SECRET, algorithms=["HS256"])
            if payload.get("jti"):
                await redis_service.revoke_session(current_user["id"], payload["jti"])
        except JWTError:
            pass
    response.delete_cookie(key="hk_refresh_token", path="/")
    return {"status": "logged_out"}


async def update_admin_profile(current_user: dict, name: str, email: str) -> dict:
    clean_email = email.lower().strip()
    clean_name = name.strip()
    if await admin_repo.email_exists_for_other(clean_email, current_user["id"]):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Email is already in use")

    updated = await admin_repo.update_by_id(
        current_user["id"],
        {"name": clean_name, "email": clean_email},
    )
    if not updated:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

    return {
        "status": "updated",
        "user": {
            "id": current_user["id"],
            "name": clean_name,
            "email": clean_email,
            "role": current_user.get("role", "admin"),
        },
    }


async def change_admin_password(current_user: dict, old_password: str, new_password: str) -> dict:
    user = await admin_repo.find_active_by_id(current_user["id"])
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

    if not verify_password(old_password, user["password_hash"]):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Old password is incorrect")

    if old_password == new_password:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="New password must be different from old password")

    await admin_repo.update_by_id(
        current_user["id"],
        {"password_hash": hash_password(new_password)},
    )
    return {"status": "password_updated"}
