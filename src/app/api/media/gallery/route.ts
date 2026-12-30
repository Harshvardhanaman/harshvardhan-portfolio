import { NextResponse } from "next/server";
import {
  IMAGEKIT_LIST_URL,
  buildImageKitAuthHeader,
  getImageKitConfig,
  isAllowedFolder,
} from "@/lib/imagekit";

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
}

const PAGE_SIZE = 100;
const MAX_PAGES = 5; // Supports up to 500 files per folder safely.

function formatReadableTitle(filename: string): string {
  const withoutExt = filename.replace(/\.[^/.]+$/, "");
  // Strip ImageKit's trailing unique suffix (e.g. "main-gate_Ab12Cd34Ef")
  const withoutUnique = withoutExt.replace(/_[a-zA-Z0-9]{6,}$/, "");
  const cleaned = withoutUnique.replace(/[-_]+/g, " ").replace(/\s+/g, " ").trim();
  if (!cleaned) return "Untitled Frame";
  return cleaned.replace(/\b\w/g, (ch) => ch.toUpperCase());
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const folder = (searchParams.get("folder") || "").trim().toLowerCase();

  if (!isAllowedFolder(folder)) {
    return NextResponse.json({ error: "Invalid folder parameter." }, { status: 400 });
  }

  const config = getImageKitConfig();
  if (!config) {
    return NextResponse.json(
      { items: [] },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  }

  const authHeader = buildImageKitAuthHeader(config.privateKey);
  const collected: ImageKitRawItem[] = [];

  for (let page = 0; page < MAX_PAGES; page++) {
    const params = new URLSearchParams({
      type: "file",
      path: `/${folder}/`,
      limit: String(PAGE_SIZE),
      skip: String(page * PAGE_SIZE),
    });

    const apiRes = await fetch(`${IMAGEKIT_LIST_URL}?${params.toString()}`, {
      method: "GET",
      headers: {
        Accept: "application/json",
        Authorization: authHeader,
      },
      cache: "no-store",
    });

    if (!apiRes.ok) {
      return NextResponse.json(
        { error: `Could not load gallery (HTTP ${apiRes.status}).` },
        { status: 502, headers: { "Cache-Control": "no-store" } }
      );
    }

    const batch = (await apiRes.json()) as ImageKitRawItem[];
    collected.push(...batch);
    if (batch.length < PAGE_SIZE) break;
  }

  const items: GalleryMediaItem[] = collected
    .filter((item) => Boolean(item.filePath && item.url))
    .map((item) => {
      const cleanPath = item.filePath.startsWith("/") ? item.filePath : `/${item.filePath}`;
      const isVideo = /\.(mp4|webm)$/i.test(cleanPath) || (item.mime || "").startsWith("video/");
      // Width-only transforms preserve every image's natural aspect ratio (no cropping).
      const thumbUrl = isVideo
        ? item.url
        : `${config.urlEndpoint}${cleanPath}?tr=w-1000,q-82,f-auto`;
      const fullUrl = isVideo
        ? item.url
        : `${config.urlEndpoint}${cleanPath}?tr=w-1800,q-86,f-auto`;

      return {
        fileId: item.fileId,
        key: cleanPath,
        title: formatReadableTitle(item.name || cleanPath.split("/").pop() || ""),
        url: item.url,
        thumbUrl,
        fullUrl,
        width: typeof item.width === "number" && item.width > 0 ? item.width : null,
        height: typeof item.height === "number" && item.height > 0 ? item.height : null,
        isVideo,
        uploadedAt: item.createdAt || item.updatedAt || "",
      };
    })
    .sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt));

  return NextResponse.json(
    { folder, count: items.length, items },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
