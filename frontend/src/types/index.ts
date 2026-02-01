export type SectionName = "hook" | "action" | "endCard";

export type SafePoint = {
  id: string;
  name: string;
  timestamp: string;
  html: string;
  css: string;
  js: string;
  is_favorite?: boolean;
  tags?: string[];
};

export type Section = {
  id: string;
  ad_id: string;
  name: SectionName;
  html: string;
  css: string;
  js: string;
  safe_points: SafePoint[];
  updated_at: string;
};

export type Ad = {
  id: string;
  project_id: string;
  name: string;
  created_at: string;
  updated_at: string;
  sections: Section[];
};

export type Project = {
  id: string;
  name: string;
  app_name: string;
  description: string;
  consistency_notes: string;
  consistency_media: MediaAsset[];
  global_assets: Asset[];
  created_at: string;
  updated_at: string;
  ads: Ad[];
};

export type AiConfig = {
  provider: string;
  endpoint: string;
  auth_header: string;
  model: string;
  api_key: string;
};

export type AiGenerateResponse = {
  html: string;
  css: string;
  js: string;
};

export type MediaAsset = {
  id: string;
  name: string;
  data_url: string;
};

export type AssetUsageType = "style_reference" | "layout_reference" | "code_asset" | "concept";
export type AiMode = "regenerate" | "enhance" | "addFeature" | "manual";

export type Asset = {
  id: string;
  project_id: string;
  name: string;
  data_url: string;
  asset_type: string;
  size: number;
  usage_type: AssetUsageType;
  created_at: string;
};

export type AiStep = {
  id: string;
  section_id: string;
  step_label: string;
  parent_step_label: string | null;
  mode: AiMode;
  prompt: string;
  improved_prompt: string;
  html: string;
  css: string;
  js: string;
  assets_used: string[];
  reference_images: string[];
  created_at: string;
};
