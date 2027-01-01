import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Mic } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { BladeStar, StealthCrest } from "@/components/BatEmblems";
import { SafeMarkdown } from "@/components/SafeMarkdown";
import { fetchCmsPostBySlug, isSafeHref } from "@/lib/portfolioCms";

function formatPublishDate(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

async function BlogPostView({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await fetchCmsPostBySlug(slug);
  if (!post) notFound();

  const pubDate = formatPublishDate(post.published_at || post.created_at);
  const safeCover = isSafeHref(post.cover_url) ? post.cover_url : null;

  return (
    <article className="mx-auto max-w-3xl">
      <div className="mb-8 flex flex-wrap items-center gap-4 text-[11px] font-semibold uppercase tracking-[0.22em] text-(--accent)">
        <Link
          href="/blog"
          className="inline-flex items-center gap-2 text-(--ink-muted) transition-colors hover:text-(--accent)"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>All Dispatches</span>
        </Link>
        <span className="text-(--line-strong)">|</span>
        {pubDate && <span>{pubDate}</span>}
        <span className="text-(--ink-faint)">{post.reading_time_min} min read</span>
      </div>

      <h1 className="font-display text-[clamp(2.4rem,6vw,4.5rem)] uppercase leading-[1.02] tracking-[0.04em] text-(--ink)">
        {post.title}
      </h1>

      <p className="mt-4 text-[18px] leading-relaxed text-(--ink-muted)">{post.excerpt}</p>

      {safeCover && (
        <div className="mt-10 overflow-hidden border border-(--line) bg-(--bg-soft)">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={safeCover} alt={post.title} className="block max-h-[68vh] w-full object-cover" />
        </div>
      )}

      <div className="my-10 flex items-center gap-4 text-(--accent)" aria-hidden="true">
        <span className="h-px flex-1 bg-linear-to-r from-transparent via-(--line-strong) to-(--accent)/60" />
        <BladeStar className="h-3.5 w-3.5" />
        <span className="h-px flex-1 bg-linear-to-l from-transparent via-(--line-strong) to-(--accent)/60" />
      </div>

      <SafeMarkdown content={post.content_md} />

      <div className="mt-16 border-t border-(--line) pt-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link href="/blog" className="editorial-cta">
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Journal</span>
          </Link>

          <a
            href="https://harvish.onrender.com"
            target="_blank"
            rel="noreferrer"
            className="armor-btn-outline"
          >
            <Mic className="h-3.5 w-3.5 text-(--accent)" />
            <span>Discuss with Harvish</span>
          </a>
        </div>
      </div>
    </article>
  );
}

export default function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <div className="kevlar-surface relative z-10 flex min-h-screen flex-col">
      <SiteHeader activeRoute="/blog" />

      <main className="subpage-main flex-1 pb-24 pt-28 sm:pt-36">
        <div className="wrap">
          <Suspense
            fallback={
              <div className="py-16 text-center text-[11px] font-semibold uppercase tracking-[0.24em] text-(--ink-muted)">
                Opening Dispatch...
              </div>
            }
          >
            <BlogPostView params={params} />
          </Suspense>
        </div>
      </main>

      <footer className="border-t border-(--line) bg-(--bg) py-9">
        <div className="wrap flex flex-col items-start justify-between gap-4 text-[11px] uppercase tracking-[0.2em] text-(--ink-faint) sm:flex-row sm:items-center">
          <span className="inline-flex items-center gap-2.5">
            <StealthCrest className="h-3.5 w-6 text-(--accent)/80" />
            <span>© 2026 Harshvardhan Aman</span>
          </span>
          <span>Live Dispatch · Harvish CMS</span>
        </div>
      </footer>
    </div>
  );
}
