from __future__ import annotations

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.db import init_db
from app.routes import ads_router, ai_router, ai_steps_router, assets_router, projects_router
from app.routes.pipeline import router as pipeline_router

app = FastAPI(title="Playable Ads Lite API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def on_startup() -> None:
    init_db()


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


app.include_router(projects_router)
app.include_router(ads_router)
app.include_router(ai_router)
app.include_router(assets_router)
app.include_router(ai_steps_router)
app.include_router(pipeline_router)
