import { NextResponse } from "next/server";
import { DEFAULT_SITE_SETTINGS, fetchCmsSettings, isSafeHref } from "@/lib/portfolioCms";

/** Same-origin proxy route so HomeCinema receives live Admin copy without CORS issues. */
export async function GET() {
  const remote = await fetchCmsSettings();
  if (!remote) {
    return NextResponse.json(
      { live: false, settings: DEFAULT_SITE_SETTINGS },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  }

  const safeSettings = {
    ...DEFAULT_SITE_SETTINGS,
    ...remote,
    harvish_url: isSafeHref(remote.harvish_url)
      ? remote.harvish_url
      : DEFAULT_SITE_SETTINGS.harvish_url,
  };

  return NextResponse.json(
    { live: true, settings: safeSettings },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
