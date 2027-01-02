import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { SafeMarkdown } from "@/components/SafeMarkdown";
import { SiteHeader } from "@/components/SiteHeader";
import {
  extractProjectLayers,
  fetchCmsProjectBySlug,
  isSafeHref,
} from "@/lib/portfolioCms";

interface ExternalAction {
  label: string;
  href: string;
}

async function ProjectDetailView({ params }: { params: Promise<{ slug: string }> }) {
  await connection();
  const { slug } = await params;
  const project = await fetchCmsProjectBySlug(slug);
  if (!project) notFound();

  const actions: ExternalAction[] = [];
  if (isSafeHref(project.live_url)) {
    actions.push({ label: "Visit Live", href: project.live_url as string });
  }
  if (isSafeHref(project.github_url)) {
    actions.push({ label: "GitHub", href: project.github_url as string });
  }
  if (isSafeHref(project.linkedin_url)) {
    actions.push({ label: "LinkedIn Post", href: project.linkedin_url as string });
  }
  if (isSafeHref(project.social_url)) {
    actions.push({
      label: project.social_label?.trim() || "Featured Post",
      href: project.social_url as string,
    });
  }

  const layers = extractProjectLayers(project);
  const safeCover = isSafeHref(project.cover_url) ? project.cover_url : null;
  const overview = (project.case_study_md || "").trim();

  return (
    <article className="plate mx-auto max-w-4xl rounded-xl p-6 sm:p-12" data-cam="mid">
      <div className="mb-8 flex flex-wrap items-center gap-4">
        <Link
          href="/projects"
          className="t-label inline-flex items-center gap-2 text-(--ink-muted) transition-colors hover:text-(--accent)"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>All Projects</span>
        </Link>
        <span className="t-label text-(--accent)">{project.roman}</span>
        <span className="t-label text-(--ink-muted)">{project.role}</span>
        <span className="plate-muted t-label rounded px-4 py-1 text-(--ink)">
          {project.status}
        </span>
      </div>

      <h1 className="t-display text-(--ink)">{project.title}</h1>
      <p className="t-label mt-4 text-(--accent)">{project.stack}</p>
      <p className="t-body mt-6 max-w-2xl text-(--ink-muted)">{project.summary}</p>

      {actions.length > 0 && (
        <div className="mt-8 flex flex-wrap items-center gap-4">
          {actions.map((action, idx) => (
            <a
              key={action.label}
              href={action.href}
              target="_blank"
              rel="noreferrer"
              className={`t-label ${idx === 0 ? "btn-primary" : "btn-outline"}`}
            >
              <span>{action.label}</span>
              <ArrowUpRight className="h-4 w-4" />
            </a>
          ))}
        </div>
      )}

      {safeCover && (
        <div className="mt-10 overflow-hidden rounded-lg border border-(--line)">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={safeCover}
            alt={project.title}
            className="block max-h-[68vh] w-full object-cover"
          />
        </div>
      )}

      {layers.length > 0 && (
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          {layers.map((layer, idx) => (
            <div key={`${layer.stage}-${idx}`} className="spin-perspective spin-hover-target">
              <div className="spin-card-inner">
                <div className="spin-face-front plate-muted h-full rounded-lg p-6">
                  <div className="flex items-center justify-between gap-2">
                    <p className="t-label text-(--accent)">{layer.stage}</p>
                    <span className="t-label text-(--ink-muted)">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                  </div>
                  {layer.title && <h2 className="t-heading mt-2 text-(--ink)">{layer.title}</h2>}
                  {layer.detail && <p className="t-body mt-2 text-(--ink-muted)">{layer.detail}</p>}
                </div>
                <div
                  aria-hidden="true"
                  className="spin-face-back plate-elevated flex h-full flex-col items-center justify-center rounded-lg border border-(--accent) p-6 text-center"
                >
                  <span className="t-label text-(--accent)">
                    {String(idx + 1).padStart(2, "0")} / {String(layers.length).padStart(2, "0")}
                  </span>
                  <p className="t-heading mt-2 text-(--ink)">{layer.stage}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {overview && (
        <>
          <div className="my-10 h-px w-full bg-(--line)" aria-hidden="true" />
          <SafeMarkdown content={overview} />
        </>
      )}

      <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-(--line) pt-8">
        <Link href="/projects" className="t-label editorial-cta">
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Projects</span>
        </Link>

        <a
          href="https://harvish.onrender.com"
          target="_blank"
          rel="noreferrer"
          className="btn-outline t-label"
        >
          Ask Harvish
        </a>
      </div>
    </article>
  );
}

export default function ProjectDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <div className="relative z-10 flex min-h-screen flex-col overflow-x-clip">
      <SiteHeader activeRoute="/projects" />

      <main className="subpage-main relative z-10 flex-1 pb-24 pt-32">
        <div className="wrap">
          <Suspense
            fallback={
              <div className="t-label py-16 text-center text-(--ink-muted)">Opening project</div>
            }
          >
            <ProjectDetailView params={params} />
          </Suspense>
        </div>
      </main>

      <footer className="relative z-10 border-t border-(--line) bg-(--bg) py-12">
        <div className="wrap flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <span className="t-label text-(--ink-muted)">Harshvardhan Aman · 2027</span>
          <Link href="/projects" className="t-label editorial-cta">
            Selected Work
          </Link>
        </div>
      </footer>
    </div>
  );
}
