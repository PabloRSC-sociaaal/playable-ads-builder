from __future__ import annotations

import json
import sqlite3
import uuid
from datetime import datetime
from pathlib import Path
from typing import Any

DB_PATH = Path(__file__).resolve().parent.parent / "data.sqlite"


def now_iso() -> str:
    return datetime.utcnow().isoformat()


def create_id(prefix: str) -> str:
    return f"{prefix}_{uuid.uuid4().hex[:10]}"


def get_db() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute(
        """
        CREATE TABLE IF NOT EXISTS projects (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            app_name TEXT NOT NULL,
            description TEXT NOT NULL,
            consistency_notes TEXT NOT NULL,
            consistency_media TEXT NOT NULL,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
        )
        """
    )
    cursor.execute(
        """
        CREATE TABLE IF NOT EXISTS ads (
            id TEXT PRIMARY KEY,
            project_id TEXT NOT NULL,
            name TEXT NOT NULL,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL,
            FOREIGN KEY(project_id) REFERENCES projects(id)
        )
        """
    )
    cursor.execute(
        """
        CREATE TABLE IF NOT EXISTS sections (
            id TEXT PRIMARY KEY,
            ad_id TEXT NOT NULL,
            name TEXT NOT NULL,
            html TEXT NOT NULL,
            css TEXT NOT NULL,
            js TEXT NOT NULL,
            safe_points TEXT NOT NULL,
            updated_at TEXT NOT NULL,
            FOREIGN KEY(ad_id) REFERENCES ads(id)
        )
        """
    )
    cursor.execute(
        """
        CREATE TABLE IF NOT EXISTS ai_config (
            id INTEGER PRIMARY KEY CHECK (id = 1),
            provider TEXT NOT NULL,
            endpoint TEXT NOT NULL,
            auth_header TEXT NOT NULL,
            model TEXT NOT NULL,
            api_key TEXT NOT NULL
        )
        """
    )
    cursor.execute(
        """
        CREATE TABLE IF NOT EXISTS assets (
            id TEXT PRIMARY KEY,
            project_id TEXT NOT NULL,
            name TEXT NOT NULL,
            data_url TEXT NOT NULL,
            asset_type TEXT NOT NULL,
            size INTEGER NOT NULL,
            created_at TEXT NOT NULL,
            FOREIGN KEY(project_id) REFERENCES projects(id)
        )
        """
    )
    cursor.execute(
        """
        CREATE TABLE IF NOT EXISTS ai_steps (
            id TEXT PRIMARY KEY,
            section_id TEXT NOT NULL,
            step_label TEXT NOT NULL,
            parent_step_label TEXT,
            mode TEXT NOT NULL,
            prompt TEXT NOT NULL,
            improved_prompt TEXT NOT NULL,
            html TEXT NOT NULL,
            css TEXT NOT NULL,
            js TEXT NOT NULL,
            assets_used TEXT NOT NULL,
            reference_images TEXT NOT NULL,
            created_at TEXT NOT NULL,
            FOREIGN KEY(section_id) REFERENCES sections(id),
            UNIQUE(section_id, step_label)
        )
        """
    )
    # Migrations
    cursor.execute("PRAGMA table_info(projects)")
    columns = {row[1] for row in cursor.fetchall()}
    if "consistency_media" not in columns:
        cursor.execute(
            "ALTER TABLE projects ADD COLUMN consistency_media TEXT NOT NULL DEFAULT '[]'"
        )
    
    cursor.execute("PRAGMA table_info(assets)")
    asset_columns = {row[1] for row in cursor.fetchall()}
    if "usage_type" not in asset_columns:
        cursor.execute(
            "ALTER TABLE assets ADD COLUMN usage_type TEXT NOT NULL DEFAULT 'code_asset'"
        )
    
    conn.commit()
    conn.close()


def row_to_dict(row: sqlite3.Row) -> dict[str, Any]:
    return {key: row[key] for key in row.keys()}


def json_load(value: str, default: Any) -> Any:
    try:
        return json.loads(value)
    except Exception:
        return default
