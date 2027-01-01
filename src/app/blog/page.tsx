import { Suspense } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SubPageShell } from "@/components/SubPageShell";
import { CinemaPhoto } from "@/components/CinemaPhoto";
import { BladeStar } from "@/components/BatEmblems";
import { fetchCmsPosts, isSafeHref } from "@/lib/portfolioCms";

function formatPublishDate(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

async function BlogIndex() {
  const posts = await fetchCmsPosts();

  if (!posts || posts.length === 0) {
    return (
      <div data-cine="plate" className="armor-plate py-14 text-center">
        <div className="mx-auto mb-4 flex justify-center text-(--accent)">
          <BladeStar className="h-6 w-6" />
        </div>
        <h2 className="font-display text-3xl uppercase tracking-[0.05em] text-(--ink)">
          Ready for First Dispatch
        </h2>
        <p className="mx-auto mt-3 max-w-lg text-[15px] leading-relaxed text-(--ink-muted)">
          Write and publish your first entry from your private Harvish Admin Center—it appears here
          automatically and can sync into Harvish&apos;s memory in one click.
        </p>
        <div className="mt-7">
          <a
            href="https://harvish.onrender.com/admin/portfolio?tab=posts"
            target="_blank"
            rel="noreferrer"
            className="armor-btn-outline"
          >
            <span>Open Journal CMS</span>
            <ArrowUpRight className="h-4 w-4 text-(--accent)" />
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
      {posts.map((post) => {
        const pubDate = formatPublishDate(post.published_at || post.created_at);
        const safeCover = isSafeHref(post.cover_url) ? post.cover_url : null;

        return (
          <article
            key={post.id}
            data-hover-sound="true"
            className="armor-plate group flex flex-col justify-between"
          >
            <div>
              {safeCover && (
                <div className="relative mb-5 overflow-hidden border border-(--line)">
                  <CinemaPhoto
                    src={safeCover}
                    alt={post.title}
                    className="aspect-video w-full"
                    imgClassName="grayscale-[22%] transition-all duration-700 group-hover:scale-[1.03] group-hover:grayscale-0"
                  />
                  <div className="plate-sheen pointer-events-none absolute inset-0" aria-hidden="true" />
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-(--accent)">
                <BladeStar className="h-3 w-3" />
                {pubDate && <span>{pubDate}</span>}
                <span className="text-(--ink-faint)">
                  {post.reading_time_min} min read
                </span>
              </div>

              <h2 className="font-display mt-3 text-3xl uppercase tracking-[0.04em] text-(--ink)">
                {post.title}
              </h2>
              <p className="mt-2.5 text-[14.5px] leading-relaxed text-(--ink-muted)">
                {post.excerpt}
              </p>
            </div>

            <div className="mt-6 border-t border-(--line) pt-5">
              <Link href={`/blog/${post.slug}`} className="editorial-cta group/cta">
                <span>Read Dispatch</span>
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover/cta:-translate-y-0.5 group-hover/cta:translate-x-0.5" />
              </Link>
            </div>
          </article>
        );
      })}
    </div>
  );
}

function BlogSkeleton() {
  return (
    <div className="py-12 text-center text-[11px] font-semibold uppercase tracking-[0.24em] text-(--ink-muted)">
      Loading Dispatches...
    </div>
  );
}

export default function BlogPage() {
  return (
    <SubPageShell
      activeRoute="/blog"
      dossierCode="File 05 · Dispatches"
      subtitle="Published engineering notes and essays streamed live from your Harvish Admin Center."
      title="Journal & Essays"
    >
      <Suspense fallback={<BlogSkeleton />}>
        <BlogIndex />
      </Suspense>
    </SubPageShell>
  );
}
