import crypto from "node:crypto";

export const ALLOWED_MEDIA_FOLDERS = [
  "portraits",
  "campus",
  "travel",
  "projects",
  "broll",
] as const;

export type MediaFolder = (typeof ALLOWED_MEDIA_FOLDERS)[number];

export const ALLOWED_MIME_EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
  "video/mp4": "mp4",
  "video/webm": "webm",
};

// Matches ImageKit Forever Free upload limits with headroom.
export const MAX_IMAGE_BYTES = 20 * 1024 * 1024; // 20 MB (ImageKit free cap: 25 MB)
export const MAX_VIDEO_BYTES = 50 * 1024 * 1024; // 50 MB (ImageKit free cap: 100 MB)

export const IMAGEKIT_UPLOAD_URL = "https://upload.imagekit.io/api/v1/files/upload";
export const IMAGEKIT_LIST_URL = "https://api.imagekit.io/v1/files";

export interface ImageKitConfig {
  publicKey: string;
  privateKey: string;
  urlEndpoint: string;
}

export function getImageKitConfig(): ImageKitConfig | null {
  const publicKey = (process.env.IMAGEKIT_PUBLIC_KEY || "").trim();
  const privateKey = (process.env.IMAGEKIT_PRIVATE_KEY || "").trim();
  const urlEndpoint = (process.env.NEXT_PUBLIC_MEDIA_BASE_URL || "")
    .trim()
    .replace(/\/+$/, "");

  if (!publicKey || !privateKey || !urlEndpoint) {
    return null;
  }

  return { publicKey, privateKey, urlEndpoint };
}

export function isAllowedFolder(value: string): value is MediaFolder {
  return (ALLOWED_MEDIA_FOLDERS as readonly string[]).includes(value);
}

/** Constant-time token check protecting /api/media/* until Phase 3 wires Google OAuth CMS. */
export function verifyAdminUploadToken(request: Request): { ok: boolean; reason?: string } {
  const expected = (process.env.ADMIN_UPLOAD_SECRET || "").trim();
  if (!expected || expected.length < 16) {
    return {
      ok: false,
      reason: "ADMIN_UPLOAD_SECRET is missing or shorter than 16 characters in .env.local.",
    };
  }

  const provided = (request.headers.get("x-admin-token") || "").trim();
  if (!provided) {
    return { ok: false, reason: "Missing upload token." };
  }

  const a = Buffer.from(provided, "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return { ok: false, reason: "Invalid upload token." };
  }

  return { ok: true };
}

/** Build a clean filename restricted to alphanumeric, hyphen, and dot. */
export function sanitizeUploadFilename(rawFilename: string, contentType: string): string {
  const ext = ALLOWED_MIME_EXTENSIONS[contentType] || "bin";
  const baseName = rawFilename
    .replace(/\.[^/.]+$/, "")
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);

  return `${baseName || "frame"}.${ext}`;
}

/**
 * Generates one-time client-side upload auth parameters per ImageKit v1 spec:
 * signature = lowercase HMAC-SHA1(privateKey, token + expire).
 * Each upload MUST request a fresh UUID token.
 */
export function createUploadAuthParams(privateKey: string): {
  token: string;
  expire: number;
  signature: string;
} {
  const token = crypto.randomUUID();
  // Expire 30 minutes into the future (ImageKit requires < 1 hour in Unix seconds).
  const expire = Math.floor(Date.now() / 1000) + 1800;
  const signature = crypto
    .createHmac("sha1", privateKey)
    .update(`${token}${expire}`)
    .digest("hex");

  return { token, expire, signature };
}

export function buildImageKitAuthHeader(privateKey: string): string {
  return `Basic ${Buffer.from(`${privateKey}:`).toString("base64")}`;
}
