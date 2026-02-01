import type { AiConfig, AiGenerateResponse, AiStep, Asset, MediaAsset, Project, Section, SectionName } from "../types";

// Use environment variable or detect production URL
const getBaseUrl = (): string => {
  // Check for Vite env variable first
  if (import.meta.env.VITE_API_URL) {
    return import.meta.env.VITE_API_URL;
  }
  
  // In production, use relative URL or deployed backend
  if (import.meta.env.PROD) {
    // If on same domain, use relative path
    // Otherwise, you can set VITE_API_URL in build
    return window.location.origin.includes('localhost') 
      ? 'http://localhost:5056'
      : 'https://playable-ads-backend.onrender.com';
  }
  
  // Development default
  return 'http://localhost:5056';
};

const BASE_URL = getBaseUrl();

// Default timeout for regular requests (30 seconds)
const DEFAULT_TIMEOUT = 30000;
// Extended timeout for AI requests (3 minutes)
const AI_TIMEOUT = 180000;

async function request<T>(path: string, options?: RequestInit & { timeout?: number }): Promise<T> {
  const { timeout = DEFAULT_TIMEOUT, ...fetchOptions } = options || {};
  
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);
  
  try {
    const response = await fetch(`${BASE_URL}${path}`, {
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      ...fetchOptions
    });
    
    clearTimeout(timeoutId);
    
    if (!response.ok) {
      const text = await response.text();
      throw new Error(text || `Error ${response.status}`);
    }
    return response.json() as Promise<T>;
  } catch (error: any) {
    clearTimeout(timeoutId);
    
    if (error.name === 'AbortError') {
      throw new Error('Timeout: La petición tardó demasiado');
    }
    throw error;
  }
}

export const api = {
  listProjects() {
    return request<Project[]>("/projects");
  },
  createProject(payload: { name: string; app_name: string; description: string }) {
    return request<Project>("/projects", {
      method: "POST",
      body: JSON.stringify(payload)
    });
  },
  updateProject(projectId: string, payload: Partial<Project>) {
    return request<Project>(`/projects/${projectId}`, {
      method: "PUT",
      body: JSON.stringify(payload)
    });
  },
  deleteProject(projectId: number | string) {
    return request<{ status: string }>(`/projects/${projectId}`, { method: "DELETE" });
  },
  getAd(adId: string) {
    return request<Project["ads"][number]>(`/ads/${adId}`);
  },
  createAd(projectId: string, name?: string) {
    return request<Project["ads"][number]>(`/projects/${projectId}/ads`, {
      method: "POST",
      body: JSON.stringify({ name })
    });
  },
  updateAd(adId: string, name: string) {
    return request<Project["ads"][number]>(`/ads/${adId}`, {
      method: "PUT",
      body: JSON.stringify({ name })
    });
  },
  getSection(adId: string, section: SectionName) {
    return request<Section>(`/ads/${adId}/sections/${section}`);
  },
  updateSection(adId: string, section: SectionName, payload: Partial<Section> & { add_safe_point?: boolean; safe_point_name?: string }) {
    return request<Section>(`/ads/${adId}/sections/${section}`, {
      method: "PUT",
      body: JSON.stringify(payload)
    });
  },
  listAssets(projectId: string) {
    return request<Asset[]>(`/projects/${projectId}/assets`);
  },
  createAsset(projectId: string, payload: { name: string; data_url: string; asset_type: string; size: number; usage_type: string }) {
    return request<Asset>(`/projects/${projectId}/assets`, {
      method: "POST",
      body: JSON.stringify(payload)
    });
  },
  deleteAsset(assetId: string) {
    return request<{ status: string }>(`/assets/${assetId}`, { method: "DELETE" });
  },
  getAiConfig() {
    return request<AiConfig>("/ai/config");
  },
  saveAiConfig(payload: AiConfig) {
    return request<AiConfig>("/ai/config", {
      method: "POST",
      body: JSON.stringify(payload)
    });
  },
  generate(payload: { prompt: string; section: SectionName; mode: string; context: Record<string, unknown>; images: MediaAsset[] }) {
    return request<AiGenerateResponse>("/ai/generate", {
      method: "POST",
      body: JSON.stringify(payload),
      timeout: AI_TIMEOUT // Extended timeout for AI generation
    });
  },
  improvePrompt(prompt: string, memory?: {
    project_name: string;
    app_name: string;
    consistency_notes: string;
    section: string;
    current_code_summary: string;
    recent_steps: Array<{ step_label: string; mode: string; prompt: string; timestamp: string }>;
    key_elements: string[];
  }) {
    return request<{ improved_prompt: string }>("/ai/improve", {
      method: "POST",
      body: JSON.stringify({ prompt, memory }),
      timeout: 60000 // 1 minute for prompt improvement
    });
  },
  listAiSteps(sectionId: string | number) {
    return request<AiStep[]>(`/sections/${sectionId}/ai-steps`);
  },
  createAiStep(sectionId: string | number, payload: {
    parent_step_label: string | null;
    mode: string;
    prompt: string;
    improved_prompt: string;
    html: string;
    css: string;
    js: string;
    assets_used: string[];
    reference_images: string[];
  }) {
    return request<AiStep>(`/sections/${sectionId}/ai-steps`, {
      method: "POST",
      body: JSON.stringify(payload)
    });
  },
  getAiStep(sectionId: string | number, stepLabel: string) {
    return request<AiStep>(`/sections/${sectionId}/ai-steps/${stepLabel}`);
  },
  deleteAiStep(sectionId: string | number, stepLabel: string) {
    return request<{ status: string }>(`/sections/${sectionId}/ai-steps/${stepLabel}`, {
      method: "DELETE"
    });
  },

  // ========== Pipeline API ==========
  
  pipelineAnalyze(payload: {
    user_prompt: string;
    section: SectionName;
    mode: string;
    current_html: string;
    current_css: string;
    current_js: string;
    consistency_notes: string;
    recent_prompts: string[];
  }) {
    return request<{
      task_type: string;
      complexity: string;
      recommended_model: string;
      focus_areas: string[];
      relevant_code_sections: { html: boolean; css: boolean; js: boolean };
      optimized_prompt: string;
      reasoning: string;
      estimated_time_seconds: number;
      // Dynamic pipeline
      pipeline_steps: Array<{
        id: string;
        name: string;
        description: string;
        model: string;
        status: string;
        result?: string;
      }>;
      needs_planning: boolean;
      needs_validation: boolean;
      subtasks: string[];
    }>("/pipeline/analyze", {
      method: "POST",
      body: JSON.stringify(payload),
      timeout: 30000 // 30 seconds for analysis
    });
  },

  pipelineGenerateStream(payload: {
    optimized_prompt: string;
    section: SectionName;
    mode: string;
    task_type: string;
    focus_areas: string[];
    current_html: string;
    current_css: string;
    current_js: string;
    use_model: string;
    images: MediaAsset[];
    pipeline_steps?: Array<{ id: string; name: string; description: string; model: string; status: string }>;
  }): { url: string; body: string } {
    // Return the URL and body for streaming fetch
    return {
      url: `${BASE_URL}/pipeline/generate-stream`,
      body: JSON.stringify(payload)
    };
  }
};
