from __future__ import annotations

import json
import re
from typing import Optional

from fastapi import APIRouter, HTTPException

from app.db import create_id, get_db, now_iso, row_to_dict
from app.models import AiStep, AiStepCreate

router = APIRouter(tags=["ai_steps"])


def calculate_next_step_label(
    section_id: str, parent_step_label: Optional[str], mode: str
) -> str:
    """
    Calculate the next step label based on the versioning rules:
    - If continuing from last step: increment number (A1 → A2)
    - If branching from earlier step: increment letter (A5 → B5)
    - If regenerating: add suffix and reset (A5 → A5_1, then A1_1)
    """
    conn = get_db()
    cursor = conn.cursor()
    
    # Get all existing steps for this section
    cursor.execute(
        "SELECT step_label FROM ai_steps WHERE section_id = ? ORDER BY created_at",
        (section_id,),
    )
    existing_labels = [row[0] for row in cursor.fetchall()]
    conn.close()
    
    if not existing_labels:
        # First step ever
        return "A1"
    
    if mode == "regenerate":
        # Regenerate: add suffix and reset to A1
        if parent_step_label:
            # Extract base label and suffix
            match = re.match(r"([A-Z]\d+)(_(\d+))?", parent_step_label)
            if match:
                base = match.group(1)
                current_suffix = int(match.group(3) or 0)
                new_suffix = current_suffix + 1
                return f"{base}_{new_suffix}"
        # If no parent or parsing fails, use A1_1
        return "A1_1" if "A1_1" not in existing_labels else "A1_2"
    
    if not parent_step_label:
        # Continuing from the last step
        last_label = existing_labels[-1]
        return increment_step_number(last_label)
    
    # Branching from an earlier step
    # Check if parent is the last step
    if parent_step_label == existing_labels[-1]:
        # Continuing from last: increment number
        return increment_step_number(parent_step_label)
    else:
        # Branching: increment letter
        return increment_step_letter(parent_step_label, existing_labels)


def increment_step_number(label: str) -> str:
    """Increment the number part: A1 → A2, B5 → B6"""
    match = re.match(r"([A-Z])(\d+)(_(\d+))?", label)
    if match:
        letter = match.group(1)
        number = int(match.group(2)) + 1
        suffix = match.group(3) if match.group(3) else ""
        return f"{letter}{number}{suffix}"
    return "A1"


def increment_step_letter(label: str, existing_labels: list[str]) -> str:
    """Increment the letter part: A5 → B5, B5 → C5"""
    match = re.match(r"([A-Z])(\d+)(_(\d+))?", label)
    if match:
        current_letter = match.group(1)
        number = match.group(2)
        suffix = match.group(3) if match.group(3) else ""
        
        # Find next available letter for this number
        letter_ord = ord(current_letter)
        while True:
            letter_ord += 1
            if letter_ord > ord('Z'):
                letter_ord = ord('A')  # Wrap around (though unlikely)
            next_letter = chr(letter_ord)
            candidate = f"{next_letter}{number}{suffix}"
            if candidate not in existing_labels:
                return candidate
    return "A1"


@router.get("/sections/{section_id}/ai-steps", response_model=list[AiStep])
def list_ai_steps(section_id: str) -> list[AiStep]:
    """Get all AI steps for a section, ordered chronologically"""
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute(
        "SELECT * FROM ai_steps WHERE section_id = ? ORDER BY created_at",
        (section_id,),
    )
    rows = cursor.fetchall()
    conn.close()
    
    steps = []
    for row in rows:
        data = row_to_dict(row)
        data["assets_used"] = json.loads(data["assets_used"])
        data["reference_images"] = json.loads(data["reference_images"])
        steps.append(AiStep(**data))
    
    return steps


@router.post("/sections/{section_id}/ai-steps", response_model=AiStep)
def create_ai_step(section_id: str, payload: AiStepCreate) -> AiStep:
    """Create a new AI step with automatic label calculation"""
    conn = get_db()
    cursor = conn.cursor()
    
    # Verify section exists
    cursor.execute("SELECT id FROM sections WHERE id = ?", (section_id,))
    if not cursor.fetchone():
        conn.close()
        raise HTTPException(status_code=404, detail="Section not found")
    
    # Calculate next step label
    step_label = calculate_next_step_label(
        section_id, payload.parent_step_label, payload.mode
    )
    
    step_id = create_id("step")
    now = now_iso()
    
    cursor.execute(
        """
        INSERT INTO ai_steps (
            id, section_id, step_label, parent_step_label, mode,
            prompt, improved_prompt, html, css, js,
            assets_used, reference_images, created_at
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (
            step_id,
            section_id,
            step_label,
            payload.parent_step_label,
            payload.mode,
            payload.prompt,
            payload.improved_prompt,
            payload.html,
            payload.css,
            payload.js,
            json.dumps(payload.assets_used),
            json.dumps(payload.reference_images),
            now,
        ),
    )
    conn.commit()
    conn.close()
    
    return AiStep(
        id=step_id,
        section_id=section_id,
        step_label=step_label,
        parent_step_label=payload.parent_step_label,
        mode=payload.mode,
        prompt=payload.prompt,
        improved_prompt=payload.improved_prompt,
        html=payload.html,
        css=payload.css,
        js=payload.js,
        assets_used=payload.assets_used,
        reference_images=payload.reference_images,
        created_at=now,
    )


@router.get("/sections/{section_id}/ai-steps/{step_label}", response_model=AiStep)
def get_ai_step(section_id: str, step_label: str) -> AiStep:
    """Get a specific AI step by its label"""
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute(
        "SELECT * FROM ai_steps WHERE section_id = ? AND step_label = ?",
        (section_id, step_label),
    )
    row = cursor.fetchone()
    conn.close()
    
    if not row:
        raise HTTPException(status_code=404, detail="AI step not found")
    
    data = row_to_dict(row)
    data["assets_used"] = json.loads(data["assets_used"])
    data["reference_images"] = json.loads(data["reference_images"])
    
    return AiStep(**data)


@router.delete("/sections/{section_id}/ai-steps/{step_label}")
def delete_ai_step(section_id: str, step_label: str) -> dict[str, str]:
    """Delete an AI step"""
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute(
        "DELETE FROM ai_steps WHERE section_id = ? AND step_label = ?",
        (section_id, step_label),
    )
    conn.commit()
    conn.close()
    return {"status": "ok"}
