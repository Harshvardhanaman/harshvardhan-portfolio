import { NextResponse } from "next/server";
import {
  IMAGEKIT_LIST_URL,
  buildImageKitAuthHeader,
  getImageKitConfig,
  verifyAdminUploadToken,
} from "@/lib/imagekit";

const SAFE_FILE_ID = /^[a-zA-Z0-9_-]{8,100}$/;

export async function DELETE(request: Request) {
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

  let fileId = "";
  try {
    const body = (await request.json()) as { fileId?: string };
    fileId = (body.fileId || "").trim();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  if (!SAFE_FILE_ID.test(fileId)) {
    return NextResponse.json({ error: "Invalid ImageKit fileId." }, { status: 400 });
  }

  const apiRes = await fetch(`${IMAGEKIT_LIST_URL}/${encodeURIComponent(fileId)}`, {
    method: "DELETE",
    headers: {
      Accept: "application/json",
      Authorization: buildImageKitAuthHeader(config.privateKey),
    },
    cache: "no-store",
  });

  if (apiRes.status === 204 || apiRes.ok) {
    return NextResponse.json({ deleted: true, fileId });
  }

  if (apiRes.status === 404) {
    return NextResponse.json({ error: "File was already removed from ImageKit." }, { status: 404 });
  }

  const detail = await apiRes.text().catch(() => "");
  return NextResponse.json(
    { error: `ImageKit delete failed (HTTP ${apiRes.status}). ${detail.slice(0, 140)}` },
    { status: 502 }
  );
}
