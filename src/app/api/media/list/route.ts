import { NextResponse } from "next/server";
import {
  IMAGEKIT_LIST_URL,
  buildImageKitAuthHeader,
  getImageKitConfig,
  isAllowedFolder,
  verifyAdminUploadToken,
} from "@/lib/imagekit";

interface ImageKitListItem {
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

const PAGE_SIZE = 100;
const MAX_PAGES = 5;

export async function POST(request: Request) {
  const auth = verifyAdminUploadToken(request);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.reason || "Unauthorized" }, { status: 401 });
  }

  const config = getImageKitConfig();
  if (!config) {
    return NextResponse.json(
      { error: "ImageKit keys are not configured in your environment file yet." },
      { status: 503 }
    );
  }

  let folder = "";
  try {
    const body = (await request.json()) as { folder?: string };
    folder = (body.folder || "").trim().toLowerCase();
  } catch {
    folder = "";
  }

  if (folder && !isAllowedFolder(folder)) {
    return NextResponse.json({ error: "Unsupported folder filter." }, { status: 400 });
  }

  const authHeader = buildImageKitAuthHeader(config.privateKey);
  const rawItems: ImageKitListItem[] = [];

  for (let page = 0; page < MAX_PAGES; page++) {
    const params = new URLSearchParams({
      type: "file",
      limit: String(PAGE_SIZE),
      skip: String(page * PAGE_SIZE),
    });
    if (folder) {
      params.set("path", `/${folder}/`);
    }

    const apiRes = await fetch(`${IMAGEKIT_LIST_URL}?${params.toString()}`, {
      method: "GET",
      headers: {
        Accept: "application/json",
        Authorization: authHeader,
      },
      cache: "no-store",
    });

    if (!apiRes.ok) {
      const text = await apiRes.text().catch(() => "");
      return NextResponse.json(
        { error: `ImageKit list failed (HTTP ${apiRes.status}). ${text.slice(0, 160)}` },
        { status: 502 }
      );
    }

    const batch = (await apiRes.json()) as ImageKitListItem[];
    rawItems.push(...batch);
    if (batch.length < PAGE_SIZE) break;
  }

  const items = rawItems
    .map((item) => {
      const cleanPath = item.filePath || "";
      const isVideo = /\.(mp4|webm)$/i.test(cleanPath) || (item.mime || "").startsWith("video/");
      const previewUrl = isVideo
        ? item.url
        : `${config.urlEndpoint}${cleanPath.startsWith("/") ? "" : "/"}${cleanPath}?tr=w-640,q-76,f-auto`;

      return {
        fileId: item.fileId,
        key: cleanPath,
        url: item.url,
        previewUrl,
        size: item.size || 0,
        width: typeof item.width === "number" && item.width > 0 ? item.width : null,
        height: typeof item.height === "number" && item.height > 0 ? item.height : null,
        lastModified: item.updatedAt || item.createdAt || "",
        isVideo,
      };
    })
    .sort((a, b) => b.lastModified.localeCompare(a.lastModified));

  return NextResponse.json({ items });
}
