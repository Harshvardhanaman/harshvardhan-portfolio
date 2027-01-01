import { NextResponse } from "next/server";
import { fetchCmsProjects } from "@/lib/portfolioCms";

/** Same-origin proxy route so HomeCinema loads live CMS projects without browser CORS friction. */
export async function GET() {
  const projects = await fetchCmsProjects();
  if (projects === null) {
    return NextResponse.json(
      { live: false, items: [] },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  }

  return NextResponse.json(
    { live: true, items: projects },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
