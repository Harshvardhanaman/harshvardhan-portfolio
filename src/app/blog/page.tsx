import { Suspense } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CinemaPhoto } from "@/components/CinemaPhoto";
import { SubPageShell } from "@/components/SubPageShell";
import { fetchCmsPosts, isSafeHref } from "@/lib/portfolioCms";

function formatPublishDate(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-IN", { month: "short", year: "numeric" });
}

async function BlogIndex() {
  const posts = await fetchCmsPosts();

  if (!posts || posts.length === 0) {
    return (
      <div className="plate rounded-xl p-12 text-center" data-cam="mid">
        <h2 className="t-heading text-(--ink)">First Essays on the Way</h2>
        <p className="t-body mx-auto mt-4 max-w-md text-(--ink-muted)">
          Notes on product building, lessons from campus, and practical reflections will appear here
          shortly.
        </p>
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
            data-cam="mid"
            data-hover-sound="true"
            className="plate flex flex-col justify-between gap-6 rounded-xl p-6 sm:p-8"
          >
            <div className="space-y-4">
              {safeCover && (
                <div className="overflow-hidden rounded-lg border border-(--line)">
                  <CinemaPhoto
                    src={safeCover}
                    alt={post.title}
                    className="aspect-video w-full"
                    imgClassName="transition-transform duration-700 hover:scale-[1.03]"
                  />
                </div>
              )}

              <div className="flex flex-wrap items-center gap-4">
                {pubDate && <span className="t-label text-(--accent)">{pubDate}</span>}
                <span className="t-label text-(--ink-muted)">
                  {post.reading_time_min} min read
                </span>
              </div>

              <h2 className="t-heading text-(--ink)">{post.title}</h2>
              <p className="t-body text-(--ink-muted)">{post.excerpt}</p>
            </div>

            <div className="border-t border-(--line) pt-6">
              <Link className="t-label editorial-cta" href={`/blog/${post.slug}`}>
                <span>Read Essay</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </article>
        );
      })}
    </div>
  );
}

export default function BlogPage() {
  return (
    <SubPageShell
      activeRoute="/blog"
      eyebrow="Writing"
      subtitle="Essays and reflections on engineering craft, design clarity, and things learned along the way."
      title="Journal"
    >
      <Suspense
        fallback={
          <div className="t-label py-12 text-center text-(--ink-muted)">Loading essays</div>
        }
      >
        <BlogIndex />
      </Suspense>
    </SubPageShell>
  );
}
