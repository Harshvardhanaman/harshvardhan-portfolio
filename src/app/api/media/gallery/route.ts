import { NextResponse } from "next/server";
import {
  IMAGEKIT_LIST_URL,
  buildImageKitAuthHeader,
  getImageKitConfig,
  isAllowedFolder,
} from "@/lib/imagekit";
import { type CmsMediaMeta, fetchCmsMedia } from "@/lib/portfolioCms";

interface ImageKitRawItem {
  fileId: string;
  name: string;
  filePath: string;
  url: string;
  mime?: string;
  size?: number;
  width?: number;
  height?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface GalleryMediaItem {
  fileId: string;
  key: string;
  title: string;
  url: string;
  thumbUrl: string;
  fullUrl: string;
  width: number | null;
  height: number | null;
  isVideo: boolean;
  uploadedAt: string;
  takenDate: string | null;
  sortOrder: number | null;
}

const PAGE_SIZE = 100;
const MAX_PAGES = 5;

function formatReadableTitle(filename: string): string {
  const withoutExt = filename.replace(/\.[^/.]+$/, "");
  const withoutUnique = withoutExt.replace(/_[a-zA-Z0-9]{6,}$/, "");
  const cleaned = withoutUnique.replace(/[-_]+/g, " ").replace(/\s+/g, " ").trim();
  if (!cleaned) return "Untitled Frame";
  return cleaned.replace(/\b\w/g, (ch) => ch.toUpperCase());
}

function buildOptimizedUrl(rawUrl: string, isVideo: boolean, width: number): string {
  if (isVideo || !rawUrl.includes("ik.imagekit.io") || rawUrl.includes("tr=")) {
    return rawUrl;
  }
  const sep = rawUrl.includes("?") ? "&" : "?";
  return `${rawUrl}${sep}tr=w-${width},q-${width >= 1500 ? 86 : 82},f-auto`;
}

async function listImageKitFolder(folder: string): Promise<ImageKitRawItem[]> {
  const config = getImageKitConfig();
  if (!config) return [];

  const authHeader = buildImageKitAuthHeader(config.privateKey);
  const collected: ImageKitRawItem[] = [];

  for (let page = 0; page < MAX_PAGES; page++) {
    const params = new URLSearchParams({
      type: "file",
      path: `/${folder}/`,
      limit: String(PAGE_SIZE),
      skip: String(page * PAGE_SIZE),
    });

    try {
      const apiRes = await fetch(`${IMAGEKIT_LIST_URL}?${params.toString()}`, {
        method: "GET",
        headers: {
          Accept: "application/json",
          Authorization: authHeader,
        },
        cache: "no-store",
        signal: AbortSignal.timeout(8000),
      });

      if (!apiRes.ok) break;
      const batch = (await apiRes.json()) as ImageKitRawItem[];
      collected.push(...batch);
      if (batch.length < PAGE_SIZE) break;
    } catch {
      break;
    }
  }

  return collected;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const folder = (searchParams.get("folder") || "").trim().toLowerCase();

  if (!isAllowedFolder(folder)) {
    return NextResponse.json({ error: "Invalid folder parameter." }, { status: 400 });
  }

  // Query ImageKit and Harvish CMS metadata in parallel.
  const [ikItems, cmsItems] = await Promise.all([
    listImageKitFolder(folder),
    fetchCmsMedia(folder),
  ]);

  const config = getImageKitConfig();
  const cmsById = new Map<string, CmsMediaMeta>();
  const matchedCmsIds = new Set<string>();

  for (const row of cmsItems || []) {
    cmsById.set(row.imagekit_file_id.trim(), row);
  }

  const merged: GalleryMediaItem[] = ikItems
    .filter((item) => Boolean(item.filePath && item.url))
    .map((item) => {
      const cleanPath = item.filePath.startsWith("/") ? item.filePath : `/${item.filePath}`;
      const cmsMatch = cmsById.get(item.fileId) || cmsById.get(cleanPath) || null;
      if (cmsMatch) {
        matchedCmsIds.add(cmsMatch.id);
      }

      const isVideo =
        cmsMatch?.is_video ??
        (/\.(mp4|webm)$/i.test(cleanPath) || (item.mime || "").startsWith("video/"));

      const baseRawUrl = config
        ? `${config.urlEndpoint}${cleanPath}`
        : item.url;

      return {
        fileId: item.fileId,
        key: cleanPath,
        title: cmsMatch?.title || formatReadableTitle(item.name || cleanPath.split("/").pop() || ""),
        url: cmsMatch?.image_url || item.url,
        thumbUrl: buildOptimizedUrl(cmsMatch?.image_url || baseRawUrl, isVideo, 1000),
        fullUrl: buildOptimizedUrl(cmsMatch?.image_url || baseRawUrl, isVideo, 1800),
        width:
          cmsMatch?.width ??
          (typeof item.width === "number" && item.width > 0 ? item.width : null),
        height:
          cmsMatch?.height ??
          (typeof item.height === "number" && item.height > 0 ? item.height : null),
        isVideo,
        uploadedAt: cmsMatch?.created_at || item.createdAt || item.updatedAt || "",
        takenDate: cmsMatch?.taken_date || null,
        sortOrder: cmsMatch ? cmsMatch.sort_order : null,
      };
    });

  // Include CMS records that weren't matched in ImageKit listing (e.g., if keys aren't set locally).
  for (const row of cmsItems || []) {
    if (matchedCmsIds.has(row.id)) continue;
    merged.push({
      fileId: row.imagekit_file_id,
      key: row.imagekit_file_id,
      title: row.title,
      url: row.image_url,
      thumbUrl: buildOptimizedUrl(row.image_url, row.is_video, 1000),
      fullUrl: buildOptimizedUrl(row.image_url, row.is_video, 1800),
      width: row.width,
      height: row.height,
      isVideo: row.is_video,
      uploadedAt: row.created_at,
      takenDate: row.taken_date,
      sortOrder: row.sort_order,
    });
  }

  // CMS-ordered items appear first in ascending branch order; remaining files newest-first.
  merged.sort((a, b) => {
    if (a.sortOrder !== null && b.sortOrder !== null) {
      if (a.sortOrder !== b.sortOrder) return a.sortOrder - b.sortOrder;
    } else if (a.sortOrder !== null) {
      return -1;
    } else if (b.sortOrder !== null) {
      return 1;
    }
    return b.uploadedAt.localeCompare(a.uploadedAt);
  });

  return NextResponse.json(
    { folder, count: merged.length, items: merged },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
