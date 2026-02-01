from __future__ import annotations

from fastapi import APIRouter, HTTPException

from app.db import create_id, get_db, now_iso, row_to_dict
from app.models import Asset, AssetCreate

router = APIRouter(tags=["assets"])


@router.get("/projects/{project_id}/assets", response_model=list[Asset])
def list_assets(project_id: str) -> list[Asset]:
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM assets WHERE project_id = ? ORDER BY created_at DESC", (project_id,))
    rows = cursor.fetchall()
    conn.close()
    return [Asset(**row_to_dict(row)) for row in rows]


@router.post("/projects/{project_id}/assets", response_model=Asset)
def create_asset(project_id: str, payload: AssetCreate) -> Asset:
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT id FROM projects WHERE id = ?", (project_id,))
    if not cursor.fetchone():
        conn.close()
        raise HTTPException(status_code=404, detail="Proyecto no encontrado")
    asset_id = create_id("asset")
    now = now_iso()
    cursor.execute(
        """
        INSERT INTO assets (id, project_id, name, data_url, asset_type, size, usage_type, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (
            asset_id,
            project_id,
            payload.name,
            payload.data_url,
            payload.asset_type,
            payload.size,
            payload.usage_type,
            now,
        ),
    )
    conn.commit()
    conn.close()
    return Asset(
        id=asset_id,
        project_id=project_id,
        name=payload.name,
        data_url=payload.data_url,
        asset_type=payload.asset_type,
        size=payload.size,
        usage_type=payload.usage_type,
        created_at=now,
    )


@router.delete("/assets/{asset_id}")
def delete_asset(asset_id: str) -> dict[str, str]:
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM assets WHERE id = ?", (asset_id,))
    conn.commit()
    conn.close()
    return {"status": "ok"}
