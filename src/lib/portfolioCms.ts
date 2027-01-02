/**
 * Server-side client for Harvish's public read-only Portfolio CMS APIs.
 */

export interface CmsProjectLayer {
  stage: string;
  title: string;
  detail: string;
}

export interface CmsProject {
  id: string;
  roman: string;
  slug: string;
  title: string;
  role: string;
  stack: string;
  status: "Live" | "In Progress" | "Upcoming" | string;
  is_flagship: boolean;
  cover_url: string | null;
  live_url: string | null;
  github_url: string | null;
  linkedin_url?: string | null;
  social_url?: string | null;
  social_label?: string | null;
  summary: string;
  case_study_md: string;
  layers?: CmsProjectLayer[];
  layer_1_stage?: string | null;
  layer_1_title?: string | null;
  layer_1_detail?: string | null;
  layer_2_stage?: string | null;
  layer_2_title?: string | null;
  layer_2_detail?: string | null;
  sort_order: number;
  is_published: boolean;
  synced_memory_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface CmsMediaMeta {
  id: string;
  imagekit_file_id: string;
  folder: string;
  image_url: string;
  title: string;
  caption: string;
  location_name: string | null;
  coordinates: string | null;
  taken_date: string | null;
  album_name: string | null;
  width: number | null;
  height: number | null;
  is_video: boolean;
  is_featured: boolean;
  is_hidden: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface CmsPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content_md: string;
  cover_url: string | null;
  tags: string;
  seo_description: string | null;
  reading_time_min: number;
  is_published: boolean;
  published_at: string | null;
  synced_memory_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface CmsMilestone {
  id: string;
  roman: string;
  phase: string;
  title: string;
  date_label: string;
  location: string | null;
  description: string;
  image_url: string | null;
  sort_order: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface CmsSiteSettings {
  hero_first_name: string;
  hero_last_name: string;
  hero_location: string;
  hero_cta_label: string;
  work_eyebrow: string;
  work_heading: string;
  archive_eyebrow: string;
  archive_heading: string;
  archive_subtitle: string;
  footer_text: string;
  harvish_url: string;
}

export const DEFAULT_SITE_SETTINGS: CmsSiteSettings = {
  hero_first_name: "Harshvardhan",
  hero_last_name: "Aman",
  hero_location: "Patna · Bihar",
  hero_cta_label: "Scroll to explore",
  work_eyebrow: "Selected Work",
  work_heading: "Scroll or hover through any build to explore every layer.",
  archive_eyebrow: "Archive",
  archive_heading: "Every chapter, organized in quiet space.",
  archive_subtitle:
    "Step through engineering builds, IIT Patna campus photographs, travel frames, timeline milestones, and written reflections.",
  footer_text: "Harshvardhan Aman · 2027",
  harvish_url: "https://harvish.onrender.com",
};

const DEFAULT_HARVISH_API = "https://harvish.onrender.com";

export function getHarvishApiBase(): string {
  const configured =
    process.env.HARVISH_API_URL ||
    process.env.NEXT_PUBLIC_HARVISH_URL ||
    DEFAULT_HARVISH_API;
  return configured.trim().replace(/\/+$/, "");
}

/** Allow only https://, http://, or single-slash relative paths (blocks javascript:/data:). */
export function isSafeHref(url: string | null | undefined): boolean {
  if (!url) return false;
  const cleaned = url.trim();
  if (!cleaned) return false;
  if (cleaned.startsWith("/") && !cleaned.startsWith("//")) return true;
  try {
    const parsed = new URL(cleaned);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function extractProjectLayers(project: CmsProject): CmsProjectLayer[] {
  if (Array.isArray(project.layers) && project.layers.length > 0) {
    return project.layers
      .filter((item) => item && (item.title?.trim() || item.detail?.trim()))
      .map((item, idx) => ({
        stage: item.stage?.trim() || `Layer ${idx + 1}`,
        title: (item.title || "").trim(),
        detail: (item.detail || "").trim(),
      }));
  }

  const legacy: CmsProjectLayer[] = [];
  if (project.layer_1_title?.trim() || project.layer_1_detail?.trim()) {
    legacy.push({
      stage: project.layer_1_stage?.trim() || "Foundation",
      title: (project.layer_1_title || "").trim(),
      detail: (project.layer_1_detail || "").trim(),
    });
  }
  if (project.layer_2_title?.trim() || project.layer_2_detail?.trim()) {
    legacy.push({
      stage: project.layer_2_stage?.trim() || "Core Experience",
      title: (project.layer_2_title || "").trim(),
      detail: (project.layer_2_detail || "").trim(),
    });
  }
  return legacy;
}

async function fetchCmsJson<T>(path: string, timeoutMs = 8000): Promise<T | null> {
  const base = getHarvishApiBase();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(`${base}${path}`, {
      method: "GET",
      headers: { Accept: "application/json" },
      cache: "no-store",
      signal: controller.signal,
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchCmsSettings(): Promise<CmsSiteSettings | null> {
  return fetchCmsJson<CmsSiteSettings>("/api/v1/portfolio/settings");
}

export async function fetchCmsProjects(): Promise<CmsProject[] | null> {
  return fetchCmsJson<CmsProject[]>("/api/v1/portfolio/projects");
}

export async function fetchCmsProjectBySlug(slug: string): Promise<CmsProject | null> {
  return fetchCmsJson<CmsProject>(`/api/v1/portfolio/projects/${encodeURIComponent(slug)}`);
}

export async function fetchCmsMedia(folder?: string): Promise<CmsMediaMeta[] | null> {
  const query = folder ? `?folder=${encodeURIComponent(folder)}` : "";
  return fetchCmsJson<CmsMediaMeta[]>(`/api/v1/portfolio/media${query}`);
}

export async function fetchCmsPosts(): Promise<CmsPost[] | null> {
  return fetchCmsJson<CmsPost[]>("/api/v1/portfolio/posts");
}

export async function fetchCmsPostBySlug(slug: string): Promise<CmsPost | null> {
  return fetchCmsJson<CmsPost>(`/api/v1/portfolio/posts/${encodeURIComponent(slug)}`);
}

export async function fetchCmsMilestones(): Promise<CmsMilestone[] | null> {
  return fetchCmsJson<CmsMilestone[]>("/api/v1/portfolio/milestones");
}
