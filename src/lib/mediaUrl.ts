/**
 * Resolves a stored ImageKit path (e.g. "/campus/gate.webp") or local filename
 * to its live delivery URL with optional real-time ImageKit width/quality optimization.
 */
export function getMediaUrl(keyOrPath: string, width?: number): string {
  if (!keyOrPath) return "";
  if (keyOrPath.startsWith("http://") || keyOrPath.startsWith("https://")) {
    return keyOrPath;
  }

  const normalized = keyOrPath.replace(/^\/+/, "");
  const baseUrl = (process.env.NEXT_PUBLIC_MEDIA_BASE_URL || "").trim().replace(/\/+$/, "");

  if (baseUrl) {
    const isVideo = /\.(mp4|webm)$/i.test(normalized);
    if (width && !isVideo && baseUrl.includes("ik.imagekit.io")) {
      return `${baseUrl}/${normalized}?tr=w-${Math.round(width)},q-82,f-auto`;
    }
    return `${baseUrl}/${normalized}`;
  }

  // Fallback for local previews placed inside public/images/
  return `/images/${normalized}`;
}
