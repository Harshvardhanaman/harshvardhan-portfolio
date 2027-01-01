import { Suspense } from "react";
import { ExplodedProjectView } from "@/components/ExplodedProjectView";
import { MediaTreeGallery } from "@/components/MediaTreeGallery";
import { SubPageShell } from "@/components/SubPageShell";
import { fetchCmsProjects, isSafeHref } from "@/lib/portfolioCms";
import { EXTRA_PROJECTS, FLAGSHIP_PROJECTS, type ProjectItem } from "@/lib/siteData";

async function ProjectsList() {
  const cmsProjects = await fetchCmsProjects();
  const staticPool = [...FLAGSHIP_PROJECTS, ...EXTRA_PROJECTS];

  const items: ProjectItem[] =
    cmsProjects && cmsProjects.length > 0
      ? cmsProjects.map((p) => {
          const validLive = isSafeHref(p.live_url) ? p.live_url : null;
          const validStatus: ProjectItem["status"] =
            p.status === "In Progress" || p.status === "Upcoming" ? p.status : "Live";
          const fallbackMatch =
            staticPool.find((sp) => sp.slug === p.slug) ?? FLAGSHIP_PROJECTS[0];

          return {
            numeral: p.roman || fallbackMatch.numeral,
            slug: p.slug,
            title: p.title,
            role: p.role,
            focus: p.stack,
            summary: p.summary,
            image: p.cover_url || `/images/project-${p.slug}.jpg`,
            href: validLive || "/projects",
            external: Boolean(validLive),
            cta: validLive ? "Visit Live" : "Overview",
            status: validStatus,
            layers: fallbackMatch.layers,
          };
        })
      : [...staticPool];

  return (
    <div className="space-y-12">
      {items.map((project) => (
        <ExplodedProjectView
          key={project.slug}
          project={project}
          defaultExploded={false}
        />
      ))}
    </div>
  );
}

export default function ProjectsPage() {
  return (
    <SubPageShell
      activeRoute="/projects"
      eyebrow="Selected Work"
      subtitle="Move your cursor over or scroll past any build to unlayer its foundation, core experience, and live interface."
      title="Projects"
    >
      <div className="space-y-16">
        <Suspense
          fallback={
            <div className="t-label py-12 text-center text-(--ink-muted)">Loading work</div>
          }
        >
          <ProjectsList />
        </Suspense>

        <MediaTreeGallery folder="projects" heading="Snapshots" hideWhenEmpty />
      </div>
    </SubPageShell>
  );
}
