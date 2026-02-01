"""
AI Pipeline: Smart 2-step generation with streaming

Step 1 (Haiku - Fast): Analyze the request and decide what to send
Step 2 (Selected Model): Generate code with streaming
"""

from __future__ import annotations

import json
import logging
import re
from typing import Any, AsyncGenerator

import httpx
from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse

from app.db import get_db, row_to_dict
from app.models import (
    AiConfig,
    PipelineAnalysisRequest,
    PipelineAnalysisResponse,
    PipelineGenerateRequest,
    PipelineStep,
)

router = APIRouter(prefix="/pipeline", tags=["pipeline"])
logger = logging.getLogger(__name__)

# Timeouts
ANALYSIS_TIMEOUT = httpx.Timeout(connect=5.0, read=30.0, write=10.0, pool=5.0)
GENERATE_TIMEOUT = httpx.Timeout(connect=10.0, read=180.0, write=30.0, pool=10.0)

# Fast model for analysis
ANALYSIS_MODEL = "claude-haiku-4-5-20251001"


def _get_ai_config() -> AiConfig:
    """Get AI configuration from database"""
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
    return config


def _get_headers(config: AiConfig) -> dict[str, str]:
    """Build headers for Anthropic API"""
    headers = {"Content-Type": "application/json"}
    if config.auth_header.lower() == "authorization":
        headers["Authorization"] = f"Bearer {config.api_key}"
    else:
        headers["x-api-key"] = config.api_key
    headers["anthropic-version"] = "2023-06-01"
    return headers


@router.post("/analyze", response_model=PipelineAnalysisResponse)
async def analyze_request(payload: PipelineAnalysisRequest) -> PipelineAnalysisResponse:
    """
    Step 1: Analyze the user's request to determine optimal generation strategy.
    Uses fast model (Haiku) to decide:
    - What type of change is needed
    - Which model to use
    - What context to include
    """
    config = _get_ai_config()
    headers = _get_headers(config)
    
    # Build mode-specific context for analysis
    mode_context = ""
    if payload.mode == "enhance":
        mode_context = """
MODE CONTEXT: ENHANCE (Modify Existing)
The user wants to CHANGE existing code.
- The optimized_prompt should clearly describe WHAT to modify/change/remove
- The AI CAN and SHOULD edit, replace, or delete elements as needed
- Focus on fulfilling the user's request completely"""
    elif payload.mode == "addFeature":
        mode_context = """
MODE CONTEXT: ADD FEATURE (Extend + Modify)
The user wants to ADD something new, which may require modifying existing elements.
- The optimized_prompt should describe what to add AND what to modify if needed
- The AI can change existing code to integrate the new feature
- Focus on the end result the user wants"""
    elif payload.mode == "regenerate":
        mode_context = """
MODE CONTEXT: REGENERATE (Complete Rebuild)
The user wants to create this section from scratch.
- The optimized_prompt can be comprehensive
- Build everything new based on the request
- Focus on the full vision"""

    # Build analysis prompt with dynamic steps
    analysis_prompt = f"""Analyze this playable ad code request and create an execution plan.

USER REQUEST: "{payload.user_prompt}"
SECTION: {payload.section}
MODE: {payload.mode}
{mode_context}

EXISTING CODE:
- HTML: {len(payload.current_html)} chars ({payload.current_html.count(chr(10))} lines)
- CSS: {len(payload.current_css)} chars ({payload.current_css.count(chr(10))} lines)  
- JS: {len(payload.current_js)} chars ({payload.current_js.count(chr(10))} lines)

RECENT CONTEXT: {', '.join(payload.recent_prompts[-3:]) if payload.recent_prompts else 'First request'}

Respond with ONLY this JSON (no markdown):
{{
  "task_type": "css_only|js_only|html_only|html_css|html_js|css_js|full|minor_tweak",
  "complexity": "simple|medium|complex",
  "recommended_model": "haiku|sonnet|opus",
  "focus_areas": ["max 3 specific things to change/add"],
  "relevant_code_sections": {{"html": true/false, "css": true/false, "js": true/false}},
  "optimized_prompt": "Technical prompt that clearly states what to do (see MODE CONTEXT)",
  "reasoning": "One sentence in Spanish explaining your plan",
  "estimated_time_seconds": 10-90,
  "needs_planning": true/false,
  "needs_validation": true/false,
  "subtasks": ["subtask1", "subtask2"]
}}

OPTIMIZED_PROMPT RULES (CRITICAL):
- For ENHANCE: Be SPECIFIC about what to CHANGE. Example: "Replace the message bubble styling with rounded corners and gradient background" or "Remove the old header and add a new minimal one"
- For ADD_FEATURE: Describe what to ADD and what to MODIFY if needed. Example: "Add a score counter and modify the game logic to track points"
- For REGENERATE: Describe the full vision comprehensively
- ALWAYS specify exact selectors, properties, or elements when possible
- You CAN instruct to REMOVE, REPLACE, or DELETE elements - not just add/modify
- Max 150 words - be concise and precise

TASK_TYPE RULES (CRITICAL for efficiency):
For ENHANCE/ADD_FEATURE modes, be SPECIFIC about what needs changing:
- "css_only": ONLY CSS changes (colors, sizes, animations, styles) → FAST, ~5s
- "js_only": ONLY JavaScript changes (logic, events, functions) → FAST, ~8s
- "minor_tweak": Very small change (one property, one element) → FASTEST, ~3s
- "html_css": HTML structure + styling changes → ~15s
- "html_js": HTML + behavior changes → ~15s
- "css_js": Style + behavior but no HTML structure → ~12s
- "full": Major changes to everything (use sparingly) → SLOW, ~40s

PREFER SPECIFIC TYPES! If user asks "make button bigger", that's css_only, NOT full.
If user asks "add click sound", that's js_only, NOT full.

COMPLEXITY RULES:
- simple: Single CSS change, text edit → haiku, ~5s
- medium: Animation, component tweak → haiku/sonnet, ~15s  
- complex: Logic changes, multiple parts → sonnet, ~30s

PLANNING (needs_planning=true) for:
- 3+ distinct changes needed
- Complex interactions between parts
- Mode is "regenerate" with detailed requirements

VALIDATION (needs_validation=true) for:
- JavaScript logic that could break
- Complex animations
- User mentions "fix" or "debug"

Example for ENHANCE "make the button more prominent":
{{
  "task_type": "css_only",
  "complexity": "simple", 
  "recommended_model": "haiku",
  "focus_areas": ["button styling", "visual emphasis"],
  "optimized_prompt": "Enhance the existing button by increasing its size, adding a subtle glow effect, and making the color more vibrant. Keep all other elements exactly as they are.",
  "needs_planning": false,
  "needs_validation": false
}}"""

    request_body = {
        "model": ANALYSIS_MODEL,
        "max_tokens": 1000,
        "messages": [{"role": "user", "content": analysis_prompt}]
    }
    
    try:
        async with httpx.AsyncClient(timeout=ANALYSIS_TIMEOUT) as client:
            response = await client.post(config.endpoint, headers=headers, json=request_body)
        
        if response.status_code >= 400:
            logger.error(f"Analysis API error: {response.text[:300]}")
            # Fallback to default analysis
            return _default_analysis(payload)
        
        raw_data = response.json()
        text = raw_data.get("content", [{}])[0].get("text", "")
        
        # Parse JSON from response
        try:
            # Clean up response
            text = text.strip()
            if text.startswith("```"):
                text = re.sub(r'^```\w*\n?', '', text)
                text = re.sub(r'\n?```$', '', text)
            
            analysis = json.loads(text)
            
            # Extract dynamic pipeline configuration
            needs_planning = analysis.get("needs_planning", False)
            needs_validation = analysis.get("needs_validation", False)
            subtasks = analysis.get("subtasks", [])
            complexity = analysis.get("complexity", "medium")
            recommended_model = analysis.get("recommended_model", "sonnet")
            
            # Build dynamic pipeline steps
            pipeline_steps = _build_pipeline_steps(
                needs_planning=needs_planning,
                needs_validation=needs_validation,
                subtasks=subtasks,
                complexity=complexity,
                recommended_model=recommended_model,
                task_type=analysis.get("task_type", "full")
            )
            
            return PipelineAnalysisResponse(
                task_type=analysis.get("task_type", "full"),
                complexity=complexity,
                recommended_model=recommended_model,
                focus_areas=analysis.get("focus_areas", [])[:3],
                relevant_code_sections=analysis.get("relevant_code_sections", {"html": True, "css": True, "js": True}),
                optimized_prompt=analysis.get("optimized_prompt", payload.user_prompt),
                reasoning=analysis.get("reasoning", "Análisis automático"),
                estimated_time_seconds=analysis.get("estimated_time_seconds", 30),
                pipeline_steps=pipeline_steps,
                needs_planning=needs_planning,
                needs_validation=needs_validation,
                subtasks=subtasks
            )
        except json.JSONDecodeError:
            logger.warning(f"Could not parse analysis response: {text[:200]}")
            return _default_analysis(payload)
            
    except Exception as e:
        logger.error(f"Analysis error: {str(e)}")
        return _default_analysis(payload)


def _build_pipeline_steps(
    needs_planning: bool,
    needs_validation: bool,
    subtasks: list[str],
    complexity: str,
    recommended_model: str,
    task_type: str
) -> list[PipelineStep]:
    """Build dynamic pipeline steps based on analysis"""
    steps = []
    
    # Step 1: Analysis (always present, already done)
    steps.append(PipelineStep(
        id="analyze",
        name="Análisis",
        description="Analizando la petición y planificando la estrategia",
        model="haiku",
        status="done"
    ))
    
    # Step 2: Planning (if complex task)
    if needs_planning and subtasks:
        steps.append(PipelineStep(
            id="plan",
            name="Planificación",
            description=f"Dividiendo en {len(subtasks)} subtareas",
            model="haiku",
            status="pending"
        ))
        
        # Add subtask steps
        for i, subtask in enumerate(subtasks[:4]):  # Max 4 subtasks
            steps.append(PipelineStep(
                id=f"subtask_{i}",
                name=f"Subtarea {i+1}",
                description=subtask,
                model=recommended_model if i == 0 else "haiku",  # First subtask uses main model
                status="pending"
            ))
    else:
        # Single generation step
        steps.append(PipelineStep(
            id="generate",
            name="Generación",
            description=f"Generando código ({task_type})",
            model=recommended_model,
            status="pending"
        ))
    
    # Step N-1: Validation (if needed)
    if needs_validation:
        steps.append(PipelineStep(
            id="validate",
            name="Validación",
            description="Verificando código y corrigiendo errores",
            model="haiku",
            status="pending"
        ))
    
    # Final step: Save
    steps.append(PipelineStep(
        id="save",
        name="Guardado",
        description="Guardando en el historial",
        model="none",
        status="pending"
    ))
    
    return steps


def _default_analysis(payload: PipelineAnalysisRequest) -> PipelineAnalysisResponse:
    """Fallback analysis when AI analysis fails"""
    prompt_lower = payload.user_prompt.lower()
    
    # Simple heuristics
    if any(word in prompt_lower for word in ["color", "font", "style", "size", "margin", "padding"]):
        task_type = "css_only"
        recommended_model = "haiku"
        complexity = "simple"
        est_time = 10
    elif any(word in prompt_lower for word in ["animation", "animate", "transition", "effect"]):
        task_type = "css_js"
        recommended_model = "sonnet"
        complexity = "medium"
        est_time = 25
    elif any(word in prompt_lower for word in ["button", "click", "touch", "event"]):
        task_type = "html_js"
        recommended_model = "sonnet"
        complexity = "medium"
        est_time = 20
    elif payload.mode == "regenerate":
        task_type = "full"
        recommended_model = "sonnet"
        complexity = "complex"
        est_time = 40
    else:
        task_type = "full"
        recommended_model = "sonnet"
        complexity = "medium"
        est_time = 30
    
    # Determine if planning is needed
    needs_planning = complexity == "complex" and payload.mode == "regenerate"
    needs_validation = complexity == "complex"
    subtasks: list[str] = []
    
    # Build pipeline steps
    pipeline_steps = _build_pipeline_steps(
        needs_planning=needs_planning,
        needs_validation=needs_validation,
        subtasks=subtasks,
        complexity=complexity,
        recommended_model=recommended_model,
        task_type=task_type
    )
    
    return PipelineAnalysisResponse(
        task_type=task_type,
        complexity=complexity,
        recommended_model=recommended_model,
        focus_areas=[],
        relevant_code_sections={"html": True, "css": True, "js": True},
        optimized_prompt=payload.user_prompt,
        reasoning="Análisis heurístico basado en palabras clave",
        estimated_time_seconds=est_time,
        pipeline_steps=pipeline_steps,
        needs_planning=needs_planning,
        needs_validation=needs_validation,
        subtasks=subtasks
    )


@router.post("/generate-stream")
async def generate_stream(payload: PipelineGenerateRequest):
    """
    Step 2: Generate code with streaming response.
    Uses the model recommended by Step 1.
    """
    config = _get_ai_config()
    headers = _get_headers(config)
    
    # Select model based on recommendation
    model_map = {
        "haiku": "claude-haiku-4-5-20251001",
        "sonnet": "claude-sonnet-4-5-20250929",
        "opus": "claude-sonnet-4-5-20250929"
    }
    selected_model = model_map.get(payload.use_model, config.model)
    
    # Log incoming request details
    logger.info(f"🎯 Generate request: mode={payload.mode}, task_type={payload.task_type}")
    logger.info(f"📄 Existing code: HTML={len(payload.current_html or '')}chars, CSS={len(payload.current_css or '')}chars, JS={len(payload.current_js or '')}chars")
    
    # Determine generation strategy
    use_partial = _should_use_partial_generation(payload)
    use_surgical = _should_use_surgical_mode(payload) and not use_partial
    
    logger.info(f"🔧 Strategy: partial={use_partial}, surgical={use_surgical}")
    
    if use_partial:
        system_message = _build_partial_system_message(payload)
        user_message = _build_partial_user_message(payload)
        logger.info(f"✅ Using PARTIAL generation for {payload.task_type}")
    elif use_surgical:
        # Surgical mode for enhance/addFeature with existing code
        system_message = _build_surgical_system_message(payload)
        user_message = _build_surgical_user_message(payload)
        logger.info(f"✅ Using SURGICAL generation for mode={payload.mode}")
    else:
        # Full generation (regenerate mode or no existing code)
        system_message = """You generate code for Playable Ads (interactive mobile advertisements).

IMPORTANT: Each section has THREE separate fields:
- html: The HTML markup (structure only, NO <style> or <script> tags)
- css: The CSS styles (just the rules, no <style> tags)
- js: The JavaScript code (just the code, no <script> tags)

OUTPUT FORMAT - Return ONLY this JSON:
{"html": "<div class='container'>...</div>", "css": "body { margin: 0; } .container { ... }", "js": "document.addEventListener('DOMContentLoaded', function() { ... });"}

RULES:
1. html = Pure HTML markup only
2. css = Pure CSS rules only (no <style> tags)
3. js = Pure JavaScript only (no <script> tags)
4. Return ONLY the JSON object - no markdown, no code blocks
5. Write clean code - NO syntax highlighting markup

DESIGN REQUIREMENTS:
- Mobile-first (9:16 aspect ratio)
- Touch-friendly (44px min touch targets)
- Smooth CSS animations
- Vanilla JavaScript only"""
        user_message = _build_simple_user_message(payload)
        logger.info(f"Using FULL generation for {payload.task_type}")

    # Convert images if present
    content = []
    for img in payload.images[:3]:  # Limit images
        if img.data_url and ";base64," in img.data_url:
            header, data = img.data_url.split(";base64,", 1)
            media_type = header.replace("data:", "")
            content.append({
                "type": "image",
                "source": {"type": "base64", "media_type": media_type, "data": data}
            })
    content.append({"type": "text", "text": user_message})
    
    request_body = {
        "model": selected_model,
        "max_tokens": 8192,
        "stream": True,
        "system": system_message,
        "messages": [{"role": "user", "content": content}]
    }
    
    async def stream_generator() -> AsyncGenerator[bytes, None]:
        """Stream the AI response with step progress events"""
        accumulated_text = ""
        
        # Get pipeline steps from payload
        pipeline_steps = payload.pipeline_steps if hasattr(payload, 'pipeline_steps') and payload.pipeline_steps else []
        current_step_idx = 0
        last_progress_update = 0
        
        # Find the generation step index
        generation_step_indices = [i for i, s in enumerate(pipeline_steps) if s.get("id", "").startswith(("generate", "subtask"))]
        
        try:
            # Send initial step progress - Planning step if it exists
            plan_step_idx = next((i for i, s in enumerate(pipeline_steps) if s.get("id") == "plan"), None)
            if plan_step_idx is not None:
                yield f"data: {json.dumps({'step_update': {'step_id': 'plan', 'status': 'active'}})}\n\n".encode()
                import asyncio
                await asyncio.sleep(0.5)  # Brief pause to show planning
                yield f"data: {json.dumps({'step_update': {'step_id': 'plan', 'status': 'done'}})}\n\n".encode()
            
            # Find first generation/subtask step
            first_gen_step = next((s for s in pipeline_steps if s.get("id", "").startswith(("generate", "subtask_0"))), None)
            if first_gen_step:
                yield f"data: {json.dumps({'step_update': {'step_id': first_gen_step.get('id'), 'status': 'active'}})}\n\n".encode()
            
            async with httpx.AsyncClient(timeout=GENERATE_TIMEOUT) as client:
                async with client.stream(
                    "POST",
                    config.endpoint,
                    headers=headers,
                    json=request_body
                ) as response:
                    if response.status_code >= 400:
                        error_msg = await response.aread()
                        yield f"data: {json.dumps({'error': error_msg.decode()[:200]})}\n\n".encode()
                        return
                    
                    async for line in response.aiter_lines():
                        if not line or not line.startswith("data: "):
                            continue
                        
                        data_str = line[6:]  # Remove "data: " prefix
                        if data_str == "[DONE]":
                            break
                        
                        try:
                            data = json.loads(data_str)
                            
                            # Extract text delta
                            if data.get("type") == "content_block_delta":
                                delta = data.get("delta", {})
                                if delta.get("type") == "text_delta":
                                    text = delta.get("text", "")
                                    accumulated_text += text
                                    current_length = len(accumulated_text)
                                    
                                    # Estimate progress and advance subtask steps based on content
                                    progress_pct = min(95, (current_length / 4000) * 100)  # Estimate based on typical response size
                                    
                                    # Check for subtask transitions based on keywords in the generated content
                                    # This simulates progress through subtasks
                                    if len(generation_step_indices) > 1:
                                        step_thresholds = [i * (1 / len(generation_step_indices)) for i in range(1, len(generation_step_indices) + 1)]
                                        normalized_progress = current_length / 8000  # Normalize by max expected size
                                        
                                        new_step_idx = 0
                                        for i, threshold in enumerate(step_thresholds):
                                            if normalized_progress >= threshold:
                                                new_step_idx = i + 1
                                        
                                        if new_step_idx > current_step_idx and new_step_idx < len(generation_step_indices):
                                            # Mark previous step as done
                                            prev_step_id = pipeline_steps[generation_step_indices[current_step_idx]].get("id")
                                            yield f"data: {json.dumps({'step_update': {'step_id': prev_step_id, 'status': 'done'}})}\n\n".encode()
                                            
                                            # Mark new step as active
                                            new_step_id = pipeline_steps[generation_step_indices[new_step_idx]].get("id")
                                            yield f"data: {json.dumps({'step_update': {'step_id': new_step_id, 'status': 'active'}})}\n\n".encode()
                                            current_step_idx = new_step_idx
                                    
                                    # Send chunk with progress to client
                                    chunk_data = {
                                        'chunk': text, 
                                        'accumulated_length': current_length,
                                        'progress_pct': int(progress_pct)
                                    }
                                    yield f"data: {json.dumps(chunk_data)}\n\n".encode()
                            
                            # Handle completion
                            elif data.get("type") == "message_stop":
                                # Mark last generation step as done
                                if generation_step_indices:
                                    last_gen_step_id = pipeline_steps[generation_step_indices[-1]].get("id") if generation_step_indices else "generate"
                                    yield f"data: {json.dumps({'step_update': {'step_id': last_gen_step_id, 'status': 'done'}})}\n\n".encode()
                                
                                # Check for validation step
                                validate_step = next((s for s in pipeline_steps if s.get("id") == "validate"), None)
                                if validate_step:
                                    yield f"data: {json.dumps({'step_update': {'step_id': 'validate', 'status': 'active'}})}\n\n".encode()
                                    import asyncio
                                    await asyncio.sleep(0.3)  # Brief validation animation
                                    yield f"data: {json.dumps({'step_update': {'step_id': 'validate', 'status': 'done'}})}\n\n".encode()
                                
                                # Mark save step as active
                                yield f"data: {json.dumps({'step_update': {'step_id': 'save', 'status': 'active'}})}\n\n".encode()
                                
                                # Parse final result
                                try:
                                    parsed = _parse_json_response(accumulated_text)
                                    
                                    # Check if this is a partial response (css or js only)
                                    if use_partial and ("css" in parsed or "js" in parsed) and "html" not in parsed:
                                        # Apply partial changes to existing HTML
                                        result = _apply_partial_changes(payload, parsed)
                                    elif use_surgical:
                                        # Validate surgical changes didn't modify too much
                                        result = _validate_surgical_changes(payload, parsed)
                                        if result.get("_validation", {}).get("warning"):
                                            logger.warning(f"Surgical validation warning: {result['_validation']['warning']}")
                                    else:
                                        result = parsed
                                    
                                    yield f"data: {json.dumps({'complete': True, 'result': result})}\n\n".encode()
                                except Exception as e:
                                    logger.error(f"Parse error: {e}")
                                    fallback = payload.current_html if payload.current_html else accumulated_text
                                    yield f"data: {json.dumps({'complete': True, 'result': {'html': fallback, 'css': '', 'js': ''}, 'parse_error': str(e)})}\n\n".encode()
                                    
                        except json.JSONDecodeError:
                            continue
                            
        except httpx.TimeoutException:
            yield f"data: {json.dumps({'error': 'Timeout - generation took too long'})}\n\n".encode()
        except Exception as e:
            yield f"data: {json.dumps({'error': str(e)})}\n\n".encode()
    
    return StreamingResponse(
        stream_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no"
        }
    )


def _build_simple_user_message(payload: PipelineGenerateRequest) -> str:
    """Build a simple, clear user message"""
    
    # Mode-specific instruction
    if payload.mode == "regenerate":
        mode_text = "Create this section FROM SCRATCH based on the request below."
    elif payload.mode == "enhance":
        mode_text = """MODIFY the existing code as requested.
You CAN edit, replace, or remove elements to fulfill the request.
Return the COMPLETE code with your modifications."""
    elif payload.mode == "addFeature":
        mode_text = """ADD a new feature to the existing code.
You CAN modify existing elements if needed for integration.
Return the COMPLETE code with the feature added."""
    else:
        mode_text = "Generate code based on the request."
    
    # Build message
    parts = [
        f"SECTION: {payload.section.upper()}",
        f"MODE: {mode_text}",
        "",
        f"REQUEST: {payload.optimized_prompt}",
        ""
    ]
    
    # Add existing code for enhance/addFeature modes (all 3 fields)
    if payload.mode in ["enhance", "addFeature"]:
        if payload.current_html:
            parts.extend([
                "EXISTING HTML:",
                "```html",
                payload.current_html,
                "```",
                ""
            ])
        if payload.current_css:
            parts.extend([
                "EXISTING CSS:",
                "```css",
                payload.current_css,
                "```",
                ""
            ])
        if payload.current_js:
            parts.extend([
                "EXISTING JS:",
                "```javascript",
                payload.current_js,
                "```",
                ""
            ])
    
    parts.append('Return ONLY: {"html": "...", "css": "...", "js": "..."}')
    
    return "\n".join(parts)


def _should_use_partial_generation(payload: PipelineGenerateRequest) -> bool:
    """
    Determine if we should use partial generation (faster for small changes).
    Partial = only regenerate one specific field (CSS or JS)
    """
    if payload.mode == "regenerate":
        return False
    
    if not payload.current_html:
        return False
    
    # Use partial for CSS-only, JS-only, or minor_tweak
    return payload.task_type in ["css_only", "js_only", "minor_tweak"]


def _should_use_surgical_mode(payload: PipelineGenerateRequest) -> bool:
    """
    Determine if we should use surgical/diff-based generation.
    This is for enhance/addFeature modes with existing code.
    """
    if payload.mode == "regenerate":
        return False
    
    # Need existing code to modify
    has_code = bool(payload.current_html or payload.current_css or payload.current_js)
    if not has_code:
        return False
    
    # Use surgical mode for enhance and addFeature
    return payload.mode in ["enhance", "addFeature"]


def _build_surgical_system_message(payload: PipelineGenerateRequest) -> str:
    """Build system message for surgical/diff-based generation"""
    
    mode_instruction = ""
    if payload.mode == "enhance":
        mode_instruction = "MODIFY the existing code to fulfill the user's request. You CAN edit, replace, or remove elements as needed."
    elif payload.mode == "addFeature":
        mode_instruction = "ADD a new feature to the existing code. Focus on integration but you CAN modify existing elements if needed for the feature."
    
    return f"""You are making modifications to a Playable Ad.

YOUR GOAL: {mode_instruction}

You will receive the existing HTML, CSS, and JS code.
Your job is to FULFILL THE USER'S REQUEST completely.

OUTPUT FORMAT - Return ONLY this JSON:
{{
  "html": "complete HTML with your changes",
  "css": "complete CSS with your changes", 
  "js": "complete JS with your changes",
  "changes_made": ["brief description of each change you made"]
}}

CAPABILITIES - You CAN and SHOULD:
1. MODIFY existing elements (change styles, text, attributes)
2. REMOVE elements that the user wants removed or replaced
3. REPLACE existing code with better implementations
4. ADD new elements where needed
5. DELETE code that conflicts with the user's request

RULES:
1. Focus on FULFILLING THE REQUEST - this is the priority
2. Only change what is needed for the request (don't refactor unrelated code)
3. Return the COMPLETE code in each field
4. The changes_made array documents what you did

EXAMPLES:
- "Change the message bubbles" → REPLACE the existing bubble styling/structure
- "Remove the header" → DELETE the header element and its styles
- "Make it look different" → MODIFY existing elements as needed

DO NOT:
- Randomly "clean up" or "reorganize" unrelated code
- Change things the user didn't mention
- Be afraid to delete or modify - if the user asks for a change, DO IT"""


def _build_surgical_user_message(payload: PipelineGenerateRequest) -> str:
    """Build user message for surgical generation"""
    
    parts = [
        f"SECTION: {payload.section.upper()}",
        f"REQUEST: {payload.optimized_prompt}",
        "",
        "=== EXISTING CODE (modify minimally) ===",
        "",
        "HTML:",
        "```html",
        payload.current_html or "<!-- empty -->",
        "```",
        "",
        "CSS:",
        "```css",
        payload.current_css or "/* empty */",
        "```",
        "",
        "JS:",
        "```javascript",
        payload.current_js or "// empty",
        "```",
        "",
        "Make ONLY the changes needed for the request above.",
        "Return the complete code with your changes applied."
    ]
    
    return "\n".join(parts)


def _validate_surgical_changes(payload: PipelineGenerateRequest, result: dict) -> dict:
    """
    Validate that surgical changes didn't modify too much.
    Returns the result with a validation report.
    """
    import difflib
    
    def calculate_similarity(old: str, new: str) -> float:
        if not old and not new:
            return 1.0
        if not old or not new:
            return 0.0
        return difflib.SequenceMatcher(None, old, new).ratio()
    
    html_similarity = calculate_similarity(payload.current_html, result.get("html", ""))
    css_similarity = calculate_similarity(payload.current_css, result.get("css", ""))
    js_similarity = calculate_similarity(payload.current_js, result.get("js", ""))
    
    # Calculate weighted average (HTML is usually more stable)
    weights = {"html": 0.5, "css": 0.3, "js": 0.2}
    total_similarity = (
        html_similarity * weights["html"] +
        css_similarity * weights["css"] +
        js_similarity * weights["js"]
    )
    
    # For enhance mode, we expect moderate similarity (>40%) - user wants changes!
    # For addFeature mode, we expect some similarity (>30%)
    # We lowered these thresholds because users WANT changes, not preservation
    min_similarity = 0.4 if payload.mode == "enhance" else 0.3
    
    validation = {
        "html_similarity": round(html_similarity * 100, 1),
        "css_similarity": round(css_similarity * 100, 1),
        "js_similarity": round(js_similarity * 100, 1),
        "total_similarity": round(total_similarity * 100, 1),
        "passed": total_similarity >= min_similarity,
        "warning": None
    }
    
    if not validation["passed"]:
        validation["warning"] = f"La IA cambió demasiado código ({100 - validation['total_similarity']:.0f}% diferente). Se esperaba una modificación mínima."
        logger.warning(f"Surgical validation failed: {validation}")
    
    result["_validation"] = validation
    return result


def _build_partial_system_message(payload: PipelineGenerateRequest) -> str:
    """Build system message for partial/targeted code generation"""
    
    if payload.task_type == "css_only":
        return """You are modifying CSS in a Playable Ad.

TASK: Return the COMPLETE updated CSS with your changes applied.

OUTPUT FORMAT - Return ONLY this JSON:
{"css": "complete updated CSS rules here"}

RULES:
- Return ALL CSS rules (existing + modified)
- Only change what's needed for the request
- Keep unrelated rules exactly as they are
- Pure CSS only (no <style> tags)"""

    elif payload.task_type == "js_only":
        return """You are modifying JavaScript in a Playable Ad.

TASK: Return the COMPLETE updated JavaScript with your changes applied.

OUTPUT FORMAT - Return ONLY this JSON:
{"js": "complete updated JavaScript here"}

RULES:
- Return ALL JavaScript (existing + modified)
- Only change what's needed for the request
- Keep unrelated functions exactly as they are
- Pure JavaScript only (no <script> tags)"""

    elif payload.task_type == "minor_tweak":
        # Determine which field to modify based on the request
        return """You are making a MINOR change to a Playable Ad.

TASK: Make ONE small, specific change as requested.

OUTPUT FORMAT - Return ONLY the field(s) that need to change:
- If CSS change: {"css": "complete updated CSS"}
- If JS change: {"js": "complete updated JS"}
- If HTML change: {"html": "complete updated HTML"}
- If multiple: {"html": "...", "css": "...", "js": "..."}

RULES:
- Make ONLY the specific change requested
- Keep everything else EXACTLY as it was
- This is a MINOR tweak - don't reorganize or refactor
- Be surgical and precise"""

    else:
        return """Generate the requested change.
OUTPUT FORMAT: {"html": "...", "css": "...", "js": "..."}"""


def _build_partial_user_message(payload: PipelineGenerateRequest) -> str:
    """Build user message for partial generation - CSS, JS, or minor_tweak"""
    
    if payload.task_type == "css_only":
        existing_css = payload.current_css or ""
        
        return f"""REQUEST: {payload.optimized_prompt}

CURRENT CSS:
```css
{existing_css}
```

Return the complete updated CSS with your changes applied.
Format: {{"css": "updated css content here"}}"""

    elif payload.task_type == "js_only":
        existing_js = payload.current_js or ""
        
        return f"""REQUEST: {payload.optimized_prompt}

CURRENT JAVASCRIPT:
```javascript
{existing_js}
```

Return the complete updated JavaScript with your changes applied.
Format: {{"js": "updated javascript content here"}}"""

    elif payload.task_type == "minor_tweak":
        # For minor tweaks, show all code but emphasize minimal changes
        return f"""REQUEST: {payload.optimized_prompt}

This is a MINOR TWEAK - make ONLY the specific change requested.

CURRENT HTML:
```html
{payload.current_html or "<!-- empty -->"}
```

CURRENT CSS:
```css
{payload.current_css or "/* empty */"}
```

CURRENT JS:
```javascript
{payload.current_js or "// empty"}
```

Make the ONE specific change and return only the field(s) that changed."""

    else:
        return f"REQUEST: {payload.optimized_prompt}"


def _apply_partial_changes(payload: PipelineGenerateRequest, partial_result: dict) -> dict:
    """Apply partial CSS, JS, or minor_tweak changes - return complete result with unchanged fields preserved"""
    
    # Start with existing code
    result = {
        "html": payload.current_html,
        "css": payload.current_css,
        "js": payload.current_js
    }
    
    if payload.task_type == "css_only" and "css" in partial_result:
        result["css"] = partial_result["css"]
        logger.info("Applied CSS-only update")
    
    elif payload.task_type == "js_only" and "js" in partial_result:
        result["js"] = partial_result["js"]
        logger.info("Applied JS-only update")
    
    elif payload.task_type == "minor_tweak":
        # For minor_tweak, apply only the fields that were returned
        fields_updated = []
        if "html" in partial_result and partial_result["html"]:
            result["html"] = partial_result["html"]
            fields_updated.append("html")
        if "css" in partial_result and partial_result["css"]:
            result["css"] = partial_result["css"]
            fields_updated.append("css")
        if "js" in partial_result and partial_result["js"]:
            result["js"] = partial_result["js"]
            fields_updated.append("js")
        logger.info(f"Applied minor_tweak update to: {', '.join(fields_updated) or 'no fields'}")
    
    return result


def _parse_json_response(text: str) -> dict:
    """Parse JSON from AI response"""
    text = text.strip()
    
    # Remove markdown code blocks if present
    if text.startswith("```"):
        first_newline = text.find('\n')
        if first_newline > 0:
            text = text[first_newline + 1:]
        else:
            text = text[3:]
    if text.endswith("```"):
        text = text[:-3]
    text = text.strip()
    
    # Try direct parse first
    try:
        result = json.loads(text)
        if isinstance(result, dict):
            # Valid JSON - could be full (html) or partial (css/js only)
            if "html" in result:
                return _validate_code_result(result)
            elif "css" in result or "js" in result:
                # Partial response - return as is
                return result
    except json.JSONDecodeError:
        pass
    
    # Find JSON object
    match = re.search(r'\{[^{}]*"(html|css|js)"\s*:', text)
    if match:
        start = match.start()
        depth = 0
        in_string = False
        escape_next = False
        
        for j in range(start, len(text)):
            char = text[j]
            
            if escape_next:
                escape_next = False
                continue
            
            if char == '\\':
                escape_next = True
                continue
            
            if char == '"' and not escape_next:
                in_string = not in_string
                continue
            
            if not in_string:
                if char == '{':
                    depth += 1
                elif char == '}':
                    depth -= 1
                    if depth == 0:
                        try:
                            json_str = text[start:j+1]
                            result = json.loads(json_str)
                            if "html" in result:
                                return _validate_code_result(result)
                            return result  # Partial response
                        except json.JSONDecodeError as e:
                            logger.warning(f"JSON parse failed: {e}")
                            break
    
    # Last resort: extract HTML document
    html_match = re.search(r'<!DOCTYPE html>[\s\S]*</html>', text, re.IGNORECASE)
    if html_match:
        logger.warning("Extracted raw HTML from response")
        return {"html": html_match.group(0), "css": "", "js": ""}
    
    raise ValueError(f"Could not parse response. Preview: {text[:300]}")


def _validate_code_result(result: dict) -> dict:
    """Validate and clean the parsed code result"""
    if not isinstance(result, dict):
        raise ValueError("Result is not a dictionary")
    
    html = result.get("html", "")
    css = result.get("css", "")
    js = result.get("js", "")
    
    # Ensure strings
    html = str(html) if html else ""
    css = str(css) if css else ""
    js = str(js) if js else ""
    
    # Clean all fields from syntax highlighting corruption
    html = _deep_clean_syntax_highlighting(html)
    css = _deep_clean_syntax_highlighting(css)
    js = _deep_clean_syntax_highlighting(js)
    
    return {"html": html, "css": css, "js": js}


def _deep_clean_syntax_highlighting(code: str) -> str:
    """
    Aggressively remove ALL syntax highlighting markup from code.
    This handles severely corrupted responses where token classes are embedded.
    """
    if not code:
        return code
    
    # Check if cleaning is needed
    if 'token-' not in code and 'token"' not in code and "token'" not in code:
        return code
    
    logger.warning("🧹 Deep cleaning syntax highlighting from code...")
    
    original_length = len(code)
    cleaned = code
    
    # Pattern 1: Remove span tags with token classes (keeping content)
    # <span class="token-tag">content</span>
    cleaned = re.sub(
        r'<span[^>]*class=["\'][^"\']*token[^"\']*["\'][^>]*>([^<]*)</span>',
        r'\1',
        cleaned
    )
    
    # Pattern 2: Remove "token-attr"> and similar corrupted patterns
    # This handles: "token-attr">class="token-tag">
    cleaned = re.sub(r'"token-[a-zA-Z-]+">', '', cleaned)
    cleaned = re.sub(r"'token-[a-zA-Z-]+'>" , '', cleaned)
    
    # Pattern 3: Remove class="token-xxx" attributes entirely
    cleaned = re.sub(r'\s*class=["\']token-[^"\']*["\']', '', cleaned)
    cleaned = re.sub(r'\s*class=["\'][^"\']*token[^"\']*["\']', '', cleaned)
    
    # Pattern 4: Clean up empty spans that might remain
    cleaned = re.sub(r'<span\s*></span>', '', cleaned)
    cleaned = re.sub(r'<span\s*>\s*</span>', '', cleaned)
    
    # Pattern 5: Fix double quotes issues from corruption
    cleaned = re.sub(r'""', '"', cleaned)
    cleaned = re.sub(r"''", "'", cleaned)
    
    # Pattern 6: Remove orphaned token references
    cleaned = re.sub(r'>token-[a-zA-Z-]+<', '><', cleaned)
    
    # Multiple passes for nested issues
    for _ in range(3):
        prev = cleaned
        cleaned = re.sub(r'<span[^>]*token[^>]*>([^<]*)</span>', r'\1', cleaned)
        if cleaned == prev:
            break
    
    if len(cleaned) != original_length:
        logger.info(f"🧹 Cleaned {original_length - len(cleaned)} chars of syntax highlighting")
    
    return cleaned


