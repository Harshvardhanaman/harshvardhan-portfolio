/**
 * Server-side client for Harvish's public read-only Portfolio CMS APIs.
 * Optional fields remain nullable so Phase 4B Admin upgrades plug straight in
 * without breaking existing responses.
 */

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

async function fetchCmsJson<T>(path: string, timeoutMs = 8000): Promise<T | null> {
  const base = getHarvishApiBase();
  try {
    const res = await fetch(`${base}${path}`, {
      method: "GET",
      headers: { Accept: "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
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
