from __future__ import annotations

import json
from typing import List

from fastapi import APIRouter, HTTPException

from app.db import create_id, get_db, json_load, now_iso, row_to_dict
from app.models import Ad, Asset, Project, ProjectCreate, ProjectUpdate, Section

router = APIRouter(prefix="/projects", tags=["projects"])


def _fetch_sections(ad_id: str) -> list[Section]:
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM sections WHERE ad_id = ? ORDER BY name ASC", (ad_id,))
    rows = cursor.fetchall()
    conn.close()
    sections = []
    for row in rows:
        data = row_to_dict(row)
        data["safe_points"] = json_load(data["safe_points"], [])
        sections.append(Section(**data))
    return sections


def _fetch_ads(project_id: str) -> list[Ad]:
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM ads WHERE project_id = ? ORDER BY created_at ASC", (project_id,))
    rows = cursor.fetchall()
    conn.close()
    ads = []
    for row in rows:
        data = row_to_dict(row)
        sections = _fetch_sections(data["id"])
        ads.append(Ad(**data, sections=sections))
    return ads


def _fetch_assets(project_id: str) -> list[Asset]:
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM assets WHERE project_id = ? ORDER BY created_at DESC", (project_id,))
    rows = cursor.fetchall()
    conn.close()
    return [Asset(**row_to_dict(row)) for row in rows]


@router.get("", response_model=List[Project])
def list_projects() -> list[Project]:
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM projects ORDER BY updated_at DESC")
    rows = cursor.fetchall()
    conn.close()
    projects = []
    for row in rows:
        data = row_to_dict(row)
        data["consistency_media"] = json_load(data.get("consistency_media", "[]"), [])
        ads = _fetch_ads(data["id"])
        assets = _fetch_assets(data["id"])
        projects.append(Project(**data, ads=ads, global_assets=assets))
    return projects


@router.post("", response_model=Project)
def create_project(payload: ProjectCreate) -> Project:
    project_id = create_id("proj")
    now = now_iso()
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute(
        """
        INSERT INTO projects (id, name, app_name, description, consistency_notes, consistency_media, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (
            project_id,
            payload.name,
            payload.app_name,
            payload.description,
            payload.consistency_notes,
            json.dumps([item.model_dump() for item in payload.consistency_media]),
            now,
            now,
        ),
    )
    ad_id = create_id("ad")
    cursor.execute(
        """
        INSERT INTO ads (id, project_id, name, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?)
        """,
        (ad_id, project_id, "Ad 1", now, now),
    )
    for section_name in ["hook", "action", "endCard"]:
        section_id = create_id("sec")
        cursor.execute(
            """
            INSERT INTO sections (id, ad_id, name, html, css, js, safe_points, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                section_id,
                ad_id,
                section_name,
                f"<div class='{section_name}-root'>\n  <h1>{section_name.title()}</h1>\n</div>",
                f".{section_name}-root {{\n  font-family: system-ui, sans-serif;\n  padding: 16px;\n}}\n",
                f"console.log('{section_name} listo');",
                json.dumps([]),
                now,
            ),
        )
    conn.commit()
    conn.close()
    ads = _fetch_ads(project_id)
    assets = _fetch_assets(project_id)
    return Project(
        id=project_id,
        name=payload.name,
        app_name=payload.app_name,
        description=payload.description,
        consistency_notes=payload.consistency_notes,
        consistency_media=payload.consistency_media,
        created_at=now,
        updated_at=now,
        ads=ads,
        global_assets=assets,
    )


@router.get("/{project_id}", response_model=Project)
def get_project(project_id: str) -> Project:
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM projects WHERE id = ?", (project_id,))
    row = cursor.fetchone()
    conn.close()
    if not row:
        raise HTTPException(status_code=404, detail="Proyecto no encontrado")
    data = row_to_dict(row)
    data["consistency_media"] = json_load(data.get("consistency_media", "[]"), [])
    ads = _fetch_ads(project_id)
    assets = _fetch_assets(project_id)
    return Project(**data, ads=ads, global_assets=assets)


@router.put("/{project_id}", response_model=Project)
def update_project(project_id: str, payload: ProjectUpdate) -> Project:
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM projects WHERE id = ?", (project_id,))
    row = cursor.fetchone()
    if not row:
        conn.close()
        raise HTTPException(status_code=404, detail="Proyecto no encontrado")
    current = row_to_dict(row)
    current["consistency_media"] = json_load(current.get("consistency_media", "[]"), [])
    updated = {
        "name": payload.name or current["name"],
        "app_name": payload.app_name or current["app_name"],
        "description": payload.description if payload.description is not None else current["description"],
        "consistency_notes": payload.consistency_notes
        if payload.consistency_notes is not None
        else current["consistency_notes"],
        "consistency_media": payload.consistency_media
        if payload.consistency_media is not None
        else current["consistency_media"],
    }
    now = now_iso()
    cursor.execute(
        """
        UPDATE projects
        SET name = ?, app_name = ?, description = ?, consistency_notes = ?, consistency_media = ?, updated_at = ?
        WHERE id = ?
        """,
        (
            updated["name"],
            updated["app_name"],
            updated["description"],
            updated["consistency_notes"],
            json.dumps(updated["consistency_media"]),
            now,
            project_id,
        ),
    )
    conn.commit()
    conn.close()
    ads = _fetch_ads(project_id)
    assets = _fetch_assets(project_id)
    return Project(
        id=project_id,
        created_at=current["created_at"],
        updated_at=now,
        ads=ads,
        global_assets=assets,
        **updated,
    )


@router.delete("/{project_id}")
def delete_project(project_id: str) -> dict[str, str]:
    conn = get_db()
    cursor = conn.cursor()
    
    # Get all ads for this project
    cursor.execute("SELECT id FROM ads WHERE project_id = ?", (project_id,))
    ads = [row[0] for row in cursor.fetchall()]
    
    for ad_id in ads:
        # Get all sections for this ad
        cursor.execute("SELECT id FROM sections WHERE ad_id = ?", (ad_id,))
        sections = [row[0] for row in cursor.fetchall()]
        
        # Delete AI steps for each section
        for section_id in sections:
            cursor.execute("DELETE FROM ai_steps WHERE section_id = ?", (section_id,))
        
        # Delete sections
        cursor.execute("DELETE FROM sections WHERE ad_id = ?", (ad_id,))
    
    # Delete ads, assets, and project
    cursor.execute("DELETE FROM ads WHERE project_id = ?", (project_id,))
    cursor.execute("DELETE FROM assets WHERE project_id = ?", (project_id,))
    cursor.execute("DELETE FROM projects WHERE id = ?", (project_id,))
    
    conn.commit()
    conn.close()
    return {"status": "ok"}
