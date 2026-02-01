from __future__ import annotations

import json
import logging
import re
from typing import Any

import httpx
from fastapi import APIRouter, HTTPException

from app.db import get_db, row_to_dict
from app.models import (
    AiConfig,
    AiGenerateRequest,
    AiGenerateResponse,
    AiImproveRequest,
    AiImproveResponse,
    MediaAsset,
)

router = APIRouter(prefix="/ai", tags=["ai"])
logger = logging.getLogger(__name__)

# Timeouts: (connect, read, write, pool)
AI_TIMEOUT = httpx.Timeout(
    connect=10.0,    # 10 seconds to connect
    read=180.0,      # 180 seconds to read (AI can be slow)
    write=30.0,      # 30 seconds to write
    pool=10.0        # 10 seconds to get connection from pool
)

MAX_RETRIES = 2


@router.get("/config", response_model=AiConfig)
def get_config() -> AiConfig:
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM ai_config WHERE id = 1")
    row = cursor.fetchone()
    conn.close()
    if not row:
        return AiConfig()
    data = row_to_dict(row)
    return AiConfig(**data)


@router.post("/config", response_model=AiConfig)
def save_config(payload: AiConfig) -> AiConfig:
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute(
        """
        INSERT INTO ai_config (id, provider, endpoint, auth_header, model, api_key)
        VALUES (1, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET
            provider = excluded.provider,
            endpoint = excluded.endpoint,
            auth_header = excluded.auth_header,
            model = excluded.model,
            api_key = excluded.api_key
        """,
        (payload.provider, payload.endpoint, payload.auth_header, payload.model, payload.api_key),
    )
    conn.commit()
    conn.close()
    return payload


# Size limits
MAX_IMAGE_SIZE_MB = 5  # Max 5MB per image
MAX_TOTAL_IMAGES_SIZE_MB = 15  # Max 15MB total for all images
MAX_IMAGES_COUNT = 5  # Max 5 images per request
MAX_PROMPT_LENGTH = 50000  # Max 50K characters for prompt


def _get_base64_size_mb(base64_data: str) -> float:
    """Calculate the approximate size in MB of base64 data"""
    # Base64 encoding increases size by ~33%, so actual size is about 75% of base64 length
    return (len(base64_data) * 0.75) / (1024 * 1024)


def _image_to_anthropic(asset: MediaAsset, index: int = 0) -> dict[str, Any] | None:
    data_url = asset.data_url
    if not data_url.startswith("data:") or ";base64," not in data_url:
        logger.warning(f"Image {index}: Invalid data URL format")
        return None
    
    header, data = data_url.split(";base64,", 1)
    media_type = header.replace("data:", "")
    
    # Check image size
    size_mb = _get_base64_size_mb(data)
    logger.info(f"Image {index} ({asset.name}): {size_mb:.2f}MB, type: {media_type}")
    
    if size_mb > MAX_IMAGE_SIZE_MB:
        logger.warning(f"Image {index} too large ({size_mb:.2f}MB > {MAX_IMAGE_SIZE_MB}MB), skipping")
        return None
    
    return {
        "type": "image",
        "source": {
            "type": "base64",
            "media_type": media_type,
            "data": data,
        },
    }


@router.post("/generate", response_model=AiGenerateResponse)
async def generate(payload: AiGenerateRequest) -> AiGenerateResponse:
    """
    Generate code using AI.
    
    Limits:
    - Max {MAX_IMAGES_COUNT} images per request
    - Max {MAX_IMAGE_SIZE_MB}MB per image
    - Max {MAX_TOTAL_IMAGES_SIZE_MB}MB total for all images
    - Max {MAX_PROMPT_LENGTH} characters for prompt
    """
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM ai_config WHERE id = 1")
    row = cursor.fetchone()
    conn.close()
    if not row:
        raise HTTPException(status_code=400, detail="AI config not found")
    config = AiConfig(**row_to_dict(row))
    if not config.api_key:
        raise HTTPException(status_code=400, detail="API key not configured")

    # === VALIDATION: Check prompt size ===
    prompt_length = len(payload.prompt)
    logger.info(f"Prompt length: {prompt_length} characters")
    if prompt_length > MAX_PROMPT_LENGTH:
        raise HTTPException(
            status_code=400, 
            detail=f"Prompt demasiado largo ({prompt_length} caracteres). Máximo permitido: {MAX_PROMPT_LENGTH}"
        )

    # === VALIDATION: Check images count and size ===
    images_count = len(payload.images)
    logger.info(f"Images count: {images_count}")
    
    if images_count > MAX_IMAGES_COUNT:
        logger.warning(f"Too many images ({images_count}), limiting to {MAX_IMAGES_COUNT}")
        payload.images = payload.images[:MAX_IMAGES_COUNT]
        images_count = MAX_IMAGES_COUNT
    
    # Calculate total images size
    total_images_size_mb = 0
    for img in payload.images:
        if img.data_url and ";base64," in img.data_url:
            _, data = img.data_url.split(";base64,", 1)
            total_images_size_mb += _get_base64_size_mb(data)
    
    logger.info(f"Total images size: {total_images_size_mb:.2f}MB")
    
    if total_images_size_mb > MAX_TOTAL_IMAGES_SIZE_MB:
        raise HTTPException(
            status_code=400,
            detail=f"Imágenes demasiado grandes ({total_images_size_mb:.1f}MB). Máximo permitido: {MAX_TOTAL_IMAGES_SIZE_MB}MB. Reduce el número o tamaño de las imágenes."
        )

    headers: dict[str, str] = {"Content-Type": "application/json"}
    if config.auth_header.lower() == "authorization":
        headers["Authorization"] = f"Bearer {config.api_key}"
    else:
        headers["x-api-key"] = config.api_key

    if config.provider == "anthropic":
        headers["anthropic-version"] = "2023-06-01"
        
        # Convert images with size validation
        images_payload = []
        for i, item in enumerate(payload.images):
            img_payload = _image_to_anthropic(item, i)
            if img_payload:
                images_payload.append(img_payload)
        
        logger.info(f"Valid images for API: {len(images_payload)}")
        
        # System message for strict JSON output
        system_message = (
            "You are a Playable Ads code generator. You MUST respond with ONLY a valid JSON object, nothing else.\n"
            "No explanations, no markdown, no code blocks - just the raw JSON.\n"
            "The JSON must have exactly this structure: {\"html\": \"...\", \"css\": \"...\", \"js\": \"...\"}"
        )
        
        # User message with the request
        user_text = (
            f"Generate code for a playable ad {payload.section} section.\n\n"
            f"Mode: {payload.mode}\n"
            f"App: {payload.context.get('project', {}).get('name', 'Unknown')}\n\n"
            f"Request: {payload.prompt}\n\n"
            "Requirements:\n"
            "- Mobile-first (9:16 aspect ratio)\n"
            "- Vanilla JavaScript only\n"
            "- Touch-friendly interactions\n"
            "- CSS animations preferred\n\n"
            "Respond with ONLY this JSON (no other text):\n"
            "{\"html\": \"your html here\", \"css\": \"your css here\", \"js\": \"your js here\"}"
        )
        
        user_content = []
        if images_payload:
            user_content.extend(images_payload)
        user_content.append({"type": "text", "text": user_text})
        
        request_body = {
            "model": config.model,
            "max_tokens": 8192,
            "system": system_message,
            "messages": [
                {
                    "role": "user",
                    "content": user_content,
                }
            ],
        }
    else:
        request_body = {
            "model": config.model,
            "prompt": payload.prompt,
            "context": {**payload.context, "images": [item.model_dump() for item in payload.images]},
        }

    # Log request body size
    request_body_json = json.dumps(request_body)
    request_size_mb = len(request_body_json) / (1024 * 1024)
    logger.info(f"Request body size: {request_size_mb:.2f}MB ({len(request_body_json)} bytes)")
    
    # Warn if request is very large
    if request_size_mb > 10:
        logger.warning(f"Request is very large ({request_size_mb:.2f}MB), may cause issues")
    
    # Try with retries for transient failures
    last_error = None
    for attempt in range(MAX_RETRIES + 1):
        try:
            logger.info(f"AI generate attempt {attempt + 1}/{MAX_RETRIES + 1}")
            
            async with httpx.AsyncClient(timeout=AI_TIMEOUT) as client:
                response = await client.post(config.endpoint, headers=headers, content=request_body_json)

            if response.status_code >= 400:
                error_detail = response.text[:500] if response.text else "Unknown error"
                logger.error(f"AI API error {response.status_code}: {error_detail}")
                
                # Don't retry on 4xx client errors (except 429 rate limit)
                if response.status_code < 500 and response.status_code != 429:
                    raise HTTPException(status_code=response.status_code, detail=error_detail)
                
                # Retry on 5xx server errors or 429 rate limit
                last_error = HTTPException(status_code=response.status_code, detail=error_detail)
                if attempt < MAX_RETRIES:
                    import asyncio
                    await asyncio.sleep(2 ** attempt)  # Exponential backoff
                    continue
                raise last_error

            raw_data: Any
            try:
                raw_data = response.json()
            except Exception:
                raise HTTPException(status_code=500, detail="Respuesta IA no es JSON válido")

            text_payload = None
            if isinstance(raw_data, dict):
                text_payload = (
                    raw_data.get("content", [{}])[0].get("text")
                    if isinstance(raw_data.get("content"), list)
                    else None
                )
                text_payload = text_payload or raw_data.get("choices", [{}])[0].get("message", {}).get("content")
                text_payload = text_payload or raw_data.get("text")

            final_payload = text_payload or raw_data
            if isinstance(final_payload, str):
                original_response = final_payload
                logger.info(f"Raw AI response (first 500 chars): {final_payload[:500]}")
                
                # Strategy 1: Try to parse as-is (if it's pure JSON)
                try:
                    final_payload = json.loads(final_payload.strip())
                    logger.info("Parsed as pure JSON")
                except json.JSONDecodeError:
                    # Strategy 2: Find JSON in markdown code blocks
                    json_match = re.search(r'```(?:json)?\s*(\{[\s\S]*?\})\s*```', final_payload, re.DOTALL)
                    if json_match:
                        try:
                            final_payload = json.loads(json_match.group(1))
                            logger.info("Extracted JSON from code block")
                        except json.JSONDecodeError:
                            json_match = None
                    
                    if not json_match or isinstance(final_payload, str):
                        # Strategy 3: Find JSON object with html/css/js keys
                        # More permissive regex that captures nested braces
                        json_pattern = r'\{[^{}]*"html"[^{}]*"css"[^{}]*"js"[^{}]*\}'
                        json_match = re.search(json_pattern, final_payload, re.DOTALL)
                        
                        if not json_match:
                            # Strategy 4: Find any JSON object starting with { and ending with }
                            # Look for the first { and find its matching }
                            start_idx = final_payload.find('{')
                            if start_idx != -1:
                                brace_count = 0
                                end_idx = start_idx
                                for i, char in enumerate(final_payload[start_idx:], start_idx):
                                    if char == '{':
                                        brace_count += 1
                                    elif char == '}':
                                        brace_count -= 1
                                        if brace_count == 0:
                                            end_idx = i + 1
                                            break
                                
                                if end_idx > start_idx:
                                    potential_json = final_payload[start_idx:end_idx]
                                    try:
                                        final_payload = json.loads(potential_json)
                                        logger.info("Extracted JSON using brace matching")
                                    except json.JSONDecodeError as e:
                                        logger.error(f"Failed to parse extracted JSON: {e}")
                                        raise HTTPException(
                                            status_code=500,
                                            detail=f"La IA respondió pero el JSON es inválido. Intenta con un prompt más simple."
                                        )
                            else:
                                logger.error(f"No JSON found in response")
                                raise HTTPException(
                                    status_code=500,
                                    detail=f"AI did not return JSON. Response: {original_response[:300]}..."
                                )
                        else:
                            try:
                                final_payload = json.loads(json_match.group(0))
                                logger.info("Extracted JSON using regex pattern")
                            except json.JSONDecodeError as e:
                                logger.error(f"Failed to parse regex-matched JSON: {e}")
                                raise HTTPException(
                                    status_code=500,
                                    detail=f"JSON encontrado pero inválido. Intenta de nuevo."
                                )
                
                # Validate that we have the required fields
                if isinstance(final_payload, dict):
                    if not all(k in final_payload for k in ["html", "css", "js"]):
                        logger.warning(f"JSON missing required fields: {list(final_payload.keys())}")
                        # Try to fill missing fields with empty strings
                        final_payload.setdefault("html", "")
                        final_payload.setdefault("css", "")
                        final_payload.setdefault("js", "")

            logger.info("AI generate successful")
            return AiGenerateResponse(
                html=final_payload.get("html", ""),
                css=final_payload.get("css", ""),
                js=final_payload.get("js", ""),
                raw=raw_data,
            )
            
        except httpx.TimeoutException as e:
            logger.error(f"AI request timeout (attempt {attempt + 1}): {str(e)}")
            last_error = HTTPException(
                status_code=504, 
                detail=f"Timeout: AI took too long to respond. Try with a shorter prompt or fewer images."
            )
            if attempt < MAX_RETRIES:
                import asyncio
                await asyncio.sleep(2 ** attempt)
                continue
                
        except httpx.ConnectError as e:
            logger.error(f"AI connection error (attempt {attempt + 1}): {str(e)}")
            last_error = HTTPException(
                status_code=503, 
                detail=f"Error de conexión con la API de IA. Verifica tu conexión a internet."
            )
            if attempt < MAX_RETRIES:
                import asyncio
                await asyncio.sleep(2 ** attempt)
                continue
                
        except httpx.HTTPError as e:
            logger.error(f"AI HTTP error (attempt {attempt + 1}): {str(e)}")
            last_error = HTTPException(
                status_code=502, 
                detail=f"Error de red: {str(e)}"
            )
            if attempt < MAX_RETRIES:
                import asyncio
                await asyncio.sleep(2 ** attempt)
                continue
        
        except HTTPException:
            raise
            
        except Exception as e:
            logger.error(f"Unexpected AI error (attempt {attempt + 1}): {str(e)}")
            last_error = HTTPException(status_code=500, detail=f"Error inesperado: {str(e)}")
            if attempt < MAX_RETRIES:
                import asyncio
                await asyncio.sleep(2 ** attempt)
                continue
    
    # All retries exhausted
    raise last_error or HTTPException(status_code=500, detail="Error desconocido tras múltiples intentos")


def build_memory_context(memory) -> str:
    """Build a context string from the project memory for the prompt improver"""
    if not memory:
        return ""
    
    # Helper to get attribute from object or dict
    def get_attr(obj, key, default=""):
        if isinstance(obj, dict):
            return obj.get(key, default)
        return getattr(obj, key, default)
    
    context_parts = []
    
    # Project context
    project_name = get_attr(memory, "project_name")
    app_name = get_attr(memory, "app_name")
    if project_name or app_name:
        context_parts.append(f"PROJECT: {project_name} - App: {app_name}")
    
    # Section context
    section = get_attr(memory, "section")
    if section:
        section_names = {"hook": "HOOK (initial attention grabber)", "action": "ACTION (main gameplay)", "endCard": "END CARD (final CTA)"}
        context_parts.append(f"SECTION: {section_names.get(section, section)}")
    
    # Current code summary
    code_summary = get_attr(memory, "current_code_summary")
    if code_summary:
        context_parts.append(f"CURRENT CODE STATE:\n{code_summary}")
    
    # Key elements already added
    key_elements = get_attr(memory, "key_elements", [])
    if key_elements:
        context_parts.append(f"KEY ELEMENTS ALREADY IMPLEMENTED:\n- " + "\n- ".join(key_elements[:10]))
    
    # Recent history
    recent_steps = get_attr(memory, "recent_steps", [])
    if recent_steps:
        history_lines = []
        for step in recent_steps[-5:]:  # Last 5 steps
            mode_icons = {"regenerate": "🔄 Regenerated", "enhance": "✨ Enhanced", "addFeature": "➕ Added", "manual": "📥 Imported"}
            step_mode = get_attr(step, "mode", "unknown")
            step_label = get_attr(step, "step_label", "?")
            step_prompt = get_attr(step, "prompt", "")
            mode_text = mode_icons.get(step_mode, step_mode)
            history_lines.append(f"[{step_label}] {mode_text}: {step_prompt[:80]}{'...' if len(step_prompt) > 80 else ''}")
        context_parts.append(f"RECENT HISTORY:\n" + "\n".join(history_lines))
    
    # Consistency notes
    consistency_notes = get_attr(memory, "consistency_notes")
    if consistency_notes:
        context_parts.append(f"STYLE GUIDELINES:\n{consistency_notes[:300]}{'...' if len(consistency_notes) > 300 else ''}")
    
    return "\n\n".join(context_parts)


@router.post("/improve", response_model=AiImproveResponse)
async def improve_prompt(payload: AiImproveRequest) -> AiImproveResponse:
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM ai_config WHERE id = 1")
    row = cursor.fetchone()
    conn.close()
    if not row:
        raise HTTPException(status_code=400, detail="AI config not found")
    config = AiConfig(**row_to_dict(row))
    if not config.api_key:
        raise HTTPException(status_code=400, detail="API key not configured")

    headers: dict[str, str] = {"Content-Type": "application/json"}
    if config.auth_header.lower() == "authorization":
        headers["Authorization"] = f"Bearer {config.api_key}"
    else:
        headers["x-api-key"] = config.api_key

    # Build memory context if provided
    memory_context = build_memory_context(payload.memory) if payload.memory else ""
    
    # Create a more sophisticated prompt improvement request
    if memory_context:
        improvement_prompt = f"""You are an expert prompt engineer for playable ad code generation.

CONTEXT FROM PROJECT MEMORY:
{memory_context}

USER'S NEW REQUEST:
{payload.prompt}

YOUR TASK:
1. Translate the request to English if needed
2. Consider the project context and what has been built so far
3. Make the prompt specific, technical, and actionable for code generation
4. Reference existing elements when relevant (e.g., "enhance the existing button" not "create a button")
5. Include specific implementation details based on what we know about the project
6. Keep it concise but complete (max 2-3 sentences)

Return ONLY the improved English prompt, nothing else. Do not include any explanation or preamble."""
    else:
        improvement_prompt = f"""You are a prompt engineering expert. Translate this prompt to English if needed and improve it for code generation. Return ONLY the improved English prompt, nothing else.

Prompt: {payload.prompt}"""

    if config.provider == "anthropic":
        headers["anthropic-version"] = "2023-06-01"
        request_body = {
            "model": config.model,
            "max_tokens": 500,
            "messages": [
                {
                    "role": "user",
                    "content": [
                        {
                            "type": "text",
                            "text": improvement_prompt,
                        }
                    ],
                }
            ],
        }
    else:
        request_body = {
            "model": config.model,
            "prompt": improvement_prompt,
        }

    try:
        async with httpx.AsyncClient(timeout=AI_TIMEOUT) as client:
            response = await client.post(config.endpoint, headers=headers, json=request_body)

        if response.status_code >= 400:
            error_detail = response.text[:300] if response.text else "Unknown error"
            raise HTTPException(status_code=response.status_code, detail=error_detail)

        try:
            raw_data: Any = response.json()
        except Exception:
            raise HTTPException(status_code=500, detail="Respuesta IA no es JSON")

        improved = None
        if isinstance(raw_data, dict):
            if isinstance(raw_data.get("content"), list):
                improved = raw_data.get("content", [{}])[0].get("text")
            improved = improved or raw_data.get("choices", [{}])[0].get("message", {}).get("content")
            improved = improved or raw_data.get("text")

        if not improved or not isinstance(improved, str):
            raise HTTPException(status_code=500, detail="Could not get improved prompt")

        return AiImproveResponse(improved_prompt=improved.strip())
        
    except httpx.TimeoutException:
        raise HTTPException(status_code=504, detail="Timeout al mejorar el prompt")
    except httpx.ConnectError:
        raise HTTPException(status_code=503, detail="Error de conexión con la API de IA")
    except httpx.HTTPError as e:
        raise HTTPException(status_code=502, detail=f"Error de red: {str(e)}")
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error inesperado: {str(e)}")
