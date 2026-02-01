from __future__ import annotations

from datetime import datetime
from typing import Any, Literal, Optional

from pydantic import BaseModel, Field


SectionName = Literal["hook", "action", "endCard"]
AiMode = Literal["regenerate", "enhance", "addFeature", "manual"]


class AiStep(BaseModel):
    id: str
    section_id: str
    step_label: str  # e.g., "A1", "B3", "A1_1"
    parent_step_label: Optional[str] = None  # Previous step this was based on
    mode: AiMode
    prompt: str
    improved_prompt: str
    html: str
    css: str
    js: str
    assets_used: list[str] = Field(default_factory=list)  # Asset IDs/names
    reference_images: list[str] = Field(default_factory=list)  # Image names
    created_at: str


class AiStepCreate(BaseModel):
    # section_id comes from URL path, not body
    parent_step_label: Optional[str] = None
    mode: AiMode
    prompt: str
    improved_prompt: str
    html: str
    css: str
    js: str
    assets_used: list[str] = Field(default_factory=list)
    reference_images: list[str] = Field(default_factory=list)


class SafePoint(BaseModel):
    id: str
    name: str
    timestamp: str
    html: str
    css: str
    js: str
    is_favorite: bool = False
    tags: list[str] = Field(default_factory=list)


class Section(BaseModel):
    id: str
    ad_id: str
    name: SectionName
    html: str
    css: str
    js: str
    safe_points: list[SafePoint] = Field(default_factory=list)
    updated_at: str


class SectionUpdate(BaseModel):
    html: Optional[str] = None
    css: Optional[str] = None
    js: Optional[str] = None
    add_safe_point: bool = False
    safe_point_name: Optional[str] = None
    safe_points: Optional[list[SafePoint]] = None  # Allow direct update of safe points


class Ad(BaseModel):
    id: str
    project_id: str
    name: str
    created_at: str
    updated_at: str
    sections: list[Section] = Field(default_factory=list)


class AdCreate(BaseModel):
    name: Optional[str] = None


class AdUpdate(BaseModel):
    name: str


class MediaAsset(BaseModel):
    id: str
    name: str
    data_url: str


class Asset(BaseModel):
    id: str
    project_id: str
    name: str
    data_url: str
    asset_type: str
    size: int
    usage_type: str = "code_asset"  # style_reference, layout_reference, code_asset, concept
    created_at: str


class AssetCreate(BaseModel):
    name: str
    data_url: str
    asset_type: str
    size: int
    usage_type: str = "code_asset"


class Project(BaseModel):
    id: str
    name: str
    app_name: str
    description: str
    consistency_notes: str
    consistency_media: list[MediaAsset] = Field(default_factory=list)
    global_assets: list[Asset] = Field(default_factory=list)
    created_at: str
    updated_at: str
    ads: list[Ad] = Field(default_factory=list)


class ProjectCreate(BaseModel):
    name: str
    app_name: str
    description: str = ""
    consistency_notes: str = ""
    consistency_media: list[MediaAsset] = Field(default_factory=list)


class ProjectUpdate(BaseModel):
    name: Optional[str] = None
    app_name: Optional[str] = None
    description: Optional[str] = None
    consistency_notes: Optional[str] = None
    consistency_media: Optional[list[MediaAsset]] = None


class AiConfig(BaseModel):
    provider: str = "anthropic"
    endpoint: str = "https://api.anthropic.com/v1/messages"
    auth_header: str = "x-api-key"
    model: str = "claude-sonnet-4-5-20250929"
    api_key: str = ""


class AiGenerateRequest(BaseModel):
    prompt: str
    section: SectionName
    context: dict[str, Any] = Field(default_factory=dict)
    mode: str = "enhance"
    images: list[MediaAsset] = Field(default_factory=list)


class StepSummary(BaseModel):
    """Summary of a step for memory context"""
    step_label: str
    mode: str
    prompt: str
    timestamp: str


class ProjectMemory(BaseModel):
    """Memory context for the AI to understand project history"""
    project_name: str = ""
    app_name: str = ""
    consistency_notes: str = ""
    section: str = ""
    current_code_summary: str = ""  # Brief summary of current code state
    recent_steps: list[StepSummary] = Field(default_factory=list)  # Last N steps
    key_elements: list[str] = Field(default_factory=list)  # Main elements added/modified


class AiImproveRequest(BaseModel):
    prompt: str
    memory: Optional[ProjectMemory] = None  # Context for smarter prompt improvement


class AiImproveResponse(BaseModel):
    improved_prompt: str


class AiGenerateResponse(BaseModel):
    html: str
    css: str
    js: str
    raw: Optional[Any] = None


# ========== Pipeline Models ==========

class PipelineAnalysisRequest(BaseModel):
    """Request for Step 1: Analyze what the AI needs to do"""
    user_prompt: str
    section: SectionName
    mode: AiMode
    current_html: str = ""
    current_css: str = ""
    current_js: str = ""
    consistency_notes: str = ""
    recent_prompts: list[str] = Field(default_factory=list)  # Last 3-5 prompts


class PipelineStep(BaseModel):
    """A single step in the pipeline"""
    id: str  # "analyze", "plan", "generate_html", "generate_css", "validate", etc.
    name: str  # Display name
    description: str  # What this step does
    model: str  # Which model to use
    status: str = "pending"  # "pending", "running", "done", "skipped"
    result: Optional[str] = None  # Result/output of this step


class PipelineAnalysisResponse(BaseModel):
    """Response from Step 1: AI's analysis of the task"""
    task_type: str  # "css_only", "js_only", "html_only", "html_css", "full", "minor_tweak"
    complexity: str  # "simple", "medium", "complex"
    recommended_model: str  # "haiku", "sonnet", "opus"
    focus_areas: list[str]  # ["button", "animation", "layout"]
    relevant_code_sections: dict  # Which parts of current code are relevant
    optimized_prompt: str  # Condensed, focused prompt for step 2
    reasoning: str  # Explanation of the analysis (for UI)
    estimated_time_seconds: int  # Estimated time for generation
    
    # Dynamic pipeline steps
    pipeline_steps: list[PipelineStep] = Field(default_factory=list)
    needs_planning: bool = False  # If true, add a planning step
    needs_validation: bool = False  # If true, add a validation step
    subtasks: list[str] = Field(default_factory=list)  # For complex tasks, list of subtasks


class PipelineGenerateRequest(BaseModel):
    """Request for Step 2: Generate with streaming"""
    optimized_prompt: str
    section: SectionName
    mode: AiMode
    task_type: str
    focus_areas: list[str]
    current_html: str = ""
    current_css: str = ""
    current_js: str = ""
    use_model: str = "sonnet"  # Model to use based on Step 1
    images: list[MediaAsset] = Field(default_factory=list)
    pipeline_steps: list[dict] = Field(default_factory=list)  # Pipeline steps for progress tracking
