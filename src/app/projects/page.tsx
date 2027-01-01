import { Suspense } from "react";
import { ArrowUpRight } from "lucide-react";
import { SubPageShell } from "@/components/SubPageShell";
import { CinemaPhoto } from "@/components/CinemaPhoto";
import { BladeStar } from "@/components/BatEmblems";
import { MediaTreeGallery } from "@/components/MediaTreeGallery";
import { fetchCmsProjects, isSafeHref } from "@/lib/portfolioCms";
import { EXTRA_PROJECTS, FLAGSHIP_PROJECTS } from "@/lib/siteData";

async function ProjectsGrid() {
  const cmsProjects = await fetchCmsProjects();

  const items =
    cmsProjects && cmsProjects.length > 0
      ? cmsProjects.map((p) => {
          const validLive = isSafeHref(p.live_url) ? p.live_url : null;
          return {
            key: p.id,
            roman: p.roman || "I",
            status: p.status || "Live",
            stack: p.stack,
            image: p.cover_url || `/images/project-${p.slug}.jpg`,
            title: p.title,
            role: p.role,
            summary: p.summary,
            href: validLive,
            cta: validLive ? "Open Live" : "",
          };
        })
      : [...FLAGSHIP_PROJECTS, ...EXTRA_PROJECTS].map((p) => ({
          key: p.slug,
          roman: p.roman,
          status: p.status,
          stack: p.stack,
          image: p.image,
          title: p.title,
          role: p.role,
          summary: p.summary,
          href: p.external && isSafeHref(p.href) ? p.href : null,
          cta: p.cta,
        }));

  return (
    <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
      {items.map((project) => (
        <article
          key={project.key}
          data-hover-sound="true"
          className="armor-plate group flex flex-col justify-between"
        >
          <div>
            <div className="mb-4 flex items-center justify-between gap-2 text-[10.5px] font-semibold uppercase tracking-[0.2em] text-(--ink-faint)">
              <span className="inline-flex items-center gap-2 text-(--accent)">
                <BladeStar className="h-3 w-3" />
                {project.roman} · {project.status}
              </span>
              <span className="truncate">{project.stack}</span>
            </div>

            <div className="relative overflow-hidden border border-(--line)">
              <CinemaPhoto
                src={project.image}
                alt={project.title}
                plateNumber={project.roman}
                className="aspect-video w-full"
                imgClassName="grayscale-[30%] transition-all duration-700 group-hover:scale-[1.03] group-hover:grayscale-0"
              />
              <div className="plate-sheen pointer-events-none absolute inset-0" aria-hidden="true" />
            </div>

            <h2 className="font-display mt-6 text-3xl uppercase tracking-[0.04em] text-(--ink)">
              {project.title}
            </h2>
            <p className="mt-1 text-[12px] uppercase tracking-[0.18em] text-(--accent)/90">
              {project.role}
            </p>
            <p className="mt-3 text-[14.5px] leading-relaxed text-(--ink-muted)">
              {project.summary}
            </p>
          </div>

          {project.href && (
            <div className="mt-6 border-t border-(--line) pt-5">
              <a
                href={project.href}
                target="_blank"
                rel="noreferrer"
                className="editorial-cta"
              >
                <span>{project.cta || "Open Live"}</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          )}
        </article>
      ))}
    </div>
  );
}

function ProjectsSkeleton() {
  return (
    <div className="py-12 text-center text-[11px] font-semibold uppercase tracking-[0.24em] text-(--ink-muted)">
      Loading Arsenal...
    </div>
  );
}

export default function ProjectsPage() {
  return (
    <SubPageShell
      activeRoute="/projects"
      dossierCode="File 01 · Arsenal"
      subtitle="Live deployments, active builds, and upcoming AI agents—managed directly inside your private Harvish Admin Center."
      title="Projects & Systems"
    >
      <div className="space-y-20">
        <Suspense fallback={<ProjectsSkeleton />}>
          <ProjectsGrid />
        </Suspense>

        <MediaTreeGallery folder="projects" heading="Build Snapshots" hideWhenEmpty />
      </div>
    </SubPageShell>
  );
}
