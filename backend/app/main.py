from contextlib import asynccontextmanager
from pathlib import Path
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from .config import get_settings
from .controllers import (
    auth_controller,
    cms_controller,
    leads_controller,
    media_controller,
    public_controller,
)
from .database.mongo import close_mongo_client, ping_db
from .database.redis_cache import redis_service
from .database.seed import bootstrap_admin_user, bootstrap_cms_content, bootstrap_media_library


@asynccontextmanager
async def lifespan(_app: FastAPI):
    await ping_db()
    await redis_service.connect()
    await bootstrap_admin_user()
    await bootstrap_cms_content()
    await bootstrap_media_library()
    yield
    await redis_service.close()
    await close_mongo_client()


settings = get_settings()
app = FastAPI(title="HariKrushn DigiVerse API", version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOADS_DIR = Path(__file__).resolve().parents[1] / "uploads"
UPLOADS_DIR.mkdir(parents=True, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=str(UPLOADS_DIR)), name="uploads")

app.include_router(auth_controller.router, prefix="/api/v1")
app.include_router(public_controller.router, prefix="/api/v1")
app.include_router(leads_controller.router, prefix="/api/v1")
app.include_router(cms_controller.router, prefix="/api/v1")
app.include_router(media_controller.router, prefix="/api/v1")


@app.get("/api/v1/health")
async def health_check():
    mongo_ok = await ping_db()
    redis_client = await redis_service.connect()
    return {
        "status": "ok",
        "mongodb": "connected" if mongo_ok else "error",
        "redis": "connected" if redis_client else "unavailable",
    }
