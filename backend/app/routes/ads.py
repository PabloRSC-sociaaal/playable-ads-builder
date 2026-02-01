from __future__ import annotations

import json
from typing import List

from fastapi import APIRouter, HTTPException

from app.db import create_id, get_db, json_load, now_iso, row_to_dict
from app.models import Ad, AdCreate, AdUpdate, Section, SectionUpdate

router = APIRouter(tags=["ads"])


def _section_from_row(row) -> Section:
    data = row_to_dict(row)
    data["safe_points"] = json_load(data["safe_points"], [])
    return Section(**data)


@router.post("/projects/{project_id}/ads", response_model=Ad)
def create_ad(project_id: str, payload: AdCreate) -> Ad:
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT id FROM projects WHERE id = ?", (project_id,))
    if not cursor.fetchone():
        conn.close()
        raise HTTPException(status_code=404, detail="Proyecto no encontrado")
    ad_id = create_id("ad")
    now = now_iso()
    name = payload.name or f"Ad {now}"
    cursor.execute(
        "INSERT INTO ads (id, project_id, name, created_at, updated_at) VALUES (?, ?, ?, ?, ?)",
        (ad_id, project_id, name, now, now),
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
    cursor.execute("SELECT * FROM ads WHERE id = ?", (ad_id,))
    ad_row = cursor.fetchone()
    cursor.execute("SELECT * FROM sections WHERE ad_id = ? ORDER BY name ASC", (ad_id,))
    sections = [_section_from_row(row) for row in cursor.fetchall()]
    conn.close()
    return Ad(**row_to_dict(ad_row), sections=sections)


@router.get("/ads/{ad_id}", response_model=Ad)
def get_ad(ad_id: str) -> Ad:
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM ads WHERE id = ?", (ad_id,))
    ad_row = cursor.fetchone()
    if not ad_row:
        conn.close()
        raise HTTPException(status_code=404, detail="Ad no encontrado")
    cursor.execute("SELECT * FROM sections WHERE ad_id = ? ORDER BY name ASC", (ad_id,))
    sections = [_section_from_row(row) for row in cursor.fetchall()]
    conn.close()
    return Ad(**row_to_dict(ad_row), sections=sections)


@router.put("/ads/{ad_id}", response_model=Ad)
def update_ad(ad_id: str, payload: AdUpdate) -> Ad:
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM ads WHERE id = ?", (ad_id,))
    ad_row = cursor.fetchone()
    if not ad_row:
        conn.close()
        raise HTTPException(status_code=404, detail="Ad no encontrado")
    now = now_iso()
    cursor.execute("UPDATE ads SET name = ?, updated_at = ? WHERE id = ?", (payload.name, now, ad_id))
    conn.commit()
    cursor.execute("SELECT * FROM sections WHERE ad_id = ? ORDER BY name ASC", (ad_id,))
    sections = [_section_from_row(row) for row in cursor.fetchall()]
    conn.close()
    data = row_to_dict(ad_row)
    data["name"] = payload.name
    data["updated_at"] = now
    return Ad(**data, sections=sections)


@router.get("/ads/{ad_id}/sections/{section_name}", response_model=Section)
def get_section(ad_id: str, section_name: str) -> Section:
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute(
        "SELECT * FROM sections WHERE ad_id = ? AND name = ?",
        (ad_id, section_name),
    )
    row = cursor.fetchone()
    conn.close()
    if not row:
        raise HTTPException(status_code=404, detail="Section not found")
    return _section_from_row(row)


@router.put("/ads/{ad_id}/sections/{section_name}", response_model=Section)
def update_section(ad_id: str, section_name: str, payload: SectionUpdate) -> Section:
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute(
        "SELECT * FROM sections WHERE ad_id = ? AND name = ?",
        (ad_id, section_name),
    )
    row = cursor.fetchone()
    if not row:
        conn.close()
        raise HTTPException(status_code=404, detail="Section not found")
    current = row_to_dict(row)
    safe_points = json_load(current["safe_points"], [])
    next_html = payload.html if payload.html is not None else current["html"]
    next_css = payload.css if payload.css is not None else current["css"]
    next_js = payload.js if payload.js is not None else current["js"]
    
    # If safe_points are provided directly, use them (for updates like toggling favorites)
    if payload.safe_points is not None:
        safe_points = [sp.model_dump() for sp in payload.safe_points]
    elif payload.add_safe_point:
        safe_points.insert(
            0,
            {
                "id": create_id("sp"),
                "name": payload.safe_point_name or f"Safe Point {len(safe_points) + 1}",
                "timestamp": now_iso(),
                "html": next_html,
                "css": next_css,
                "js": next_js,
                "is_favorite": False,
                "tags": [],
            },
        )
    now = now_iso()
    cursor.execute(
        """
        UPDATE sections
        SET html = ?, css = ?, js = ?, safe_points = ?, updated_at = ?
        WHERE id = ?
        """,
        (next_html, next_css, next_js, json.dumps(safe_points), now, current["id"]),
    )
    conn.commit()
    conn.close()
    return Section(
        id=current["id"],
        ad_id=ad_id,
        name=section_name,
        html=next_html,
        css=next_css,
        js=next_js,
        safe_points=safe_points,
        updated_at=now,
    )
