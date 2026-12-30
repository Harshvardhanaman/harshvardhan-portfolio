import { NextResponse } from "next/server";
import {
  ALLOWED_MIME_EXTENSIONS,
  IMAGEKIT_UPLOAD_URL,
  MAX_IMAGE_BYTES,
  MAX_VIDEO_BYTES,
  createUploadAuthParams,
  getImageKitConfig,
  isAllowedFolder,
  sanitizeUploadFilename,
  verifyAdminUploadToken,
} from "@/lib/imagekit";

export async function POST(request: Request) {
  const auth = verifyAdminUploadToken(request);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.reason || "Unauthorized" }, { status: 401 });
  }

  const config = getImageKitConfig();
  if (!config) {
    return NextResponse.json(
      { error: "ImageKit keys are not configured in .env.local yet." },
      { status: 503 }
    );
  }

  let body: {
    folder?: string;
    filename?: string;
    contentType?: string;
    sizeBytes?: number;
  };

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const folder = (body.folder || "").trim().toLowerCase();
  const filename = (body.filename || "").trim();
  const contentType = (body.contentType || "").trim().toLowerCase();
  const sizeBytes = Number(body.sizeBytes || 0);

  if (!isAllowedFolder(folder)) {
    return NextResponse.json({ error: "Unsupported target folder." }, { status: 400 });
  }

  if (!filename) {
    return NextResponse.json({ error: "Filename is required." }, { status: 400 });
  }

  if (!(contentType in ALLOWED_MIME_EXTENSIONS)) {
    return NextResponse.json(
      { error: "Only JPG, PNG, WebP, AVIF images or MP4/WebM clips are allowed." },
      { status: 400 }
    );
  }

  const isVideo = contentType.startsWith("video/");
  const maxAllowed = isVideo ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES;
  if (!Number.isFinite(sizeBytes) || sizeBytes <= 0 || sizeBytes > maxAllowed) {
    const limitMb = Math.round(maxAllowed / (1024 * 1024));
    return NextResponse.json(
      { error: `File must be between 1 byte and ${limitMb} MB.` },
      { status: 400 }
    );
  }

  const { token, expire, signature } = createUploadAuthParams(config.privateKey);
  const safeFileName = sanitizeUploadFilename(filename, contentType);

  return NextResponse.json({
    uploadUrl: IMAGEKIT_UPLOAD_URL,
    publicKey: config.publicKey,
    token,
    expire,
    signature,
    folder: `/${folder}`,
    fileName: safeFileName,
  });
}
