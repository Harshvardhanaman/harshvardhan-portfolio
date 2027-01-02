import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { ArrowLeft } from "lucide-react";
import { SafeMarkdown } from "@/components/SafeMarkdown";
import { SiteHeader } from "@/components/SiteHeader";
import { fetchCmsPostBySlug, isSafeHref } from "@/lib/portfolioCms";

function formatPublishDate(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric" });
}

async function BlogPostView({ params }: { params: Promise<{ slug: string }> }) {
  await connection();
  const { slug } = await params;
  const post = await fetchCmsPostBySlug(slug);
  if (!post) notFound();

  const pubDate = formatPublishDate(post.published_at || post.created_at);
  const safeCover = isSafeHref(post.cover_url) ? post.cover_url : null;

  return (
    <article className="plate mx-auto max-w-3xl rounded-xl p-6 sm:p-12" data-cam="mid">
      <div className="mb-8 flex flex-wrap items-center gap-4">
        <Link
          className="t-label inline-flex items-center gap-2 text-(--ink-muted) transition-colors hover:text-(--accent)"
          href="/blog"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>All Essays</span>
        </Link>
        {pubDate && <span className="t-label text-(--accent)">{pubDate}</span>}
        <span className="t-label text-(--ink-muted)">{post.reading_time_min} min read</span>
      </div>

      <h1 className="t-display text-(--ink)">{post.title}</h1>
      <p className="t-body mt-6 text-(--ink-muted)">{post.excerpt}</p>

      {safeCover && (
        <div className="mt-8 overflow-hidden rounded-lg border border-(--line)">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={safeCover}
            alt={post.title}
            className="block max-h-[68vh] w-full object-cover"
          />
        </div>
      )}

      <div className="my-8 h-px w-full bg-(--line)" aria-hidden="true" />

      <SafeMarkdown content={post.content_md} />

      <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-(--line) pt-8">
        <Link className="t-label editorial-cta" href="/blog">
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Journal</span>
        </Link>

        <a
          href="https://harvish.onrender.com"
          target="_blank"
          rel="noreferrer"
          className="btn-outline t-label"
        >
          Discuss with Harvish
        </a>
      </div>
    </article>
  );
}

export default function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <div className="relative z-10 flex min-h-screen flex-col overflow-x-clip">
      <SiteHeader activeRoute="/blog" />

      <main className="subpage-main relative z-10 flex-1 pb-24 pt-32">
        <div className="wrap">
          <Suspense
            fallback={
              <div className="t-label py-16 text-center text-(--ink-muted)">Opening essay</div>
            }
          >
            <BlogPostView params={params} />
          </Suspense>
        </div>
      </main>

      <footer className="relative z-10 border-t border-(--line) bg-(--bg) py-12">
        <div className="wrap flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <span className="t-label text-(--ink-muted)">Harshvardhan Aman · 2027</span>
          <Link className="t-label editorial-cta" href="/blog">
            Journal
          </Link>
        </div>
      </footer>
    </div>
  );
}
