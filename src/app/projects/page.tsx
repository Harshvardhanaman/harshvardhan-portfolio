import { ArrowUpRight } from "lucide-react";
import { SubPageShell } from "@/components/SubPageShell";
import { CinemaPhoto } from "@/components/CinemaPhoto";
import { BladeStar } from "@/components/BatEmblems";
import { MediaTreeGallery } from "@/components/MediaTreeGallery";
import { EXTRA_PROJECTS, FLAGSHIP_PROJECTS } from "@/lib/siteData";

export default function ProjectsPage() {
  const allProjects = [...FLAGSHIP_PROJECTS, ...EXTRA_PROJECTS];

  return (
    <SubPageShell
      activeRoute="/projects"
      dossierCode="File 01 · Arsenal"
      title="Projects & Systems"
      subtitle="Flagship live deployments alongside active builds and upcoming AI agents. Phase 3 adds full create, edit, and upload controls inside your private Admin Center."
    >
      <div className="space-y-20">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          {allProjects.map((project) => (
            <article
              key={project.slug}
              data-cine="plate"
              data-hover-sound="true"
              className="armor-plate group flex flex-col justify-between"
            >
              <div>
                <div className="mb-4 flex items-center justify-between text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[var(--ink-faint)]">
                  <span className="inline-flex items-center gap-2 text-[var(--accent)]">
                    <BladeStar className="h-3 w-3" />
                    {project.roman} · {project.status}
                  </span>
                  <span>{project.stack}</span>
                </div>

                <div className="relative overflow-hidden border border-[var(--line)]">
                  <CinemaPhoto
                    src={project.image}
                    alt={project.title}
                    plateNumber={project.roman}
                    className="aspect-[16/9] w-full"
                    imgClassName="grayscale-[30%] transition-all duration-700 group-hover:scale-[1.03] group-hover:grayscale-0"
                  />
                  <div className="plate-sheen pointer-events-none absolute inset-0" aria-hidden="true" />
                </div>

                <h2 className="font-display mt-6 text-2xl font-medium uppercase tracking-[0.04em] text-[var(--ink)]">
                  {project.title}
                </h2>
                <p className="mt-1 text-[12px] uppercase tracking-[0.18em] text-[var(--accent)]/85">
                  {project.role}
                </p>
                <p className="mt-3 text-[14.5px] leading-relaxed text-[var(--ink-muted)]">
                  {project.summary}
                </p>
              </div>

              {project.external && (
                <div className="mt-6 border-t border-[var(--line)] pt-5">
                  <a
                    href={project.href}
                    target="_blank"
                    rel="noreferrer"
                    className="editorial-cta"
                  >
                    <span>{project.cta}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              )}
            </article>
          ))}
        </div>

        {/* Dynamic Branching Tree of Uploaded Project Visuals (hidden when empty) */}
        <MediaTreeGallery
          folder="projects"
          heading="Build Snapshots"
          hideWhenEmpty
        />
      </div>
    </SubPageShell>
  );
}
