import { Suspense } from "react";
import { ExplodedProjectView } from "@/components/ExplodedProjectView";
import { PhotoGallery } from "@/components/PhotoGallery";
import { SubPageShell } from "@/components/SubPageShell";
import {
  type CmsProject,
  extractProjectLayers,
  fetchCmsProjects,
  isSafeHref,
} from "@/lib/portfolioCms";
import {
  EXTRA_PROJECTS,
  FLAGSHIP_PROJECTS,
  type ProjectItem,
  type ProjectLink,
} from "@/lib/siteData";

function mapCmsProject(p: CmsProject, staticPool: ProjectItem[]): ProjectItem {
  const validStatus: ProjectItem["status"] =
    p.status === "In Progress" || p.status === "Upcoming" ? p.status : "Live";
  const exactFallback = staticPool.find((sp) => sp.slug === p.slug);

  const links: ProjectLink[] = [];
  if (isSafeHref(p.live_url)) {
    links.push({ label: "Visit Live", href: p.live_url as string, external: true });
  }
  if (isSafeHref(p.github_url)) {
    links.push({ label: "GitHub", href: p.github_url as string, external: true });
  }
  if (isSafeHref(p.linkedin_url)) {
    links.push({ label: "LinkedIn", href: p.linkedin_url as string, external: true });
  }
  if (isSafeHref(p.social_url)) {
    links.push({
      label: p.social_label?.trim() || "Featured Post",
      href: p.social_url as string,
      external: true,
    });
  }
  if (p.case_study_md?.trim()) {
    links.push({ label: "Read Overview", href: `/projects/${p.slug}`, external: false });
  }

  return {
    numeral: p.roman || exactFallback?.numeral || "I",
    slug: p.slug,
    title: p.title,
    role: p.role,
    focus: p.stack,
    summary: p.summary,
    image: p.cover_url || `/images/project-${p.slug}.jpg`,
    status: validStatus,
    layers: extractProjectLayers(p),
    links,
  };
}

async function ProjectsList() {
  const cmsProjects = await fetchCmsProjects();
  const staticPool = [...FLAGSHIP_PROJECTS, ...EXTRA_PROJECTS];

  const items: ProjectItem[] =
    cmsProjects && cmsProjects.length > 0
      ? cmsProjects.map((p) => mapCmsProject(p, staticPool))
      : [...staticPool];

  return (
    <div className="space-y-16">
      {items.map((project) => (
        <ExplodedProjectView key={project.slug} project={project} />
      ))}
    </div>
  );
}

export default function ProjectsPage() {
  return (
    <SubPageShell
      activeRoute="/projects"
      eyebrow="Selected Work"
      subtitle="Scroll through any build to reveal every layer automatically, or hover a card to spin it in place."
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

        <PhotoGallery
          folder="projects"
          heading="Snapshots"
          fallbackAlt="Project snapshot"
          hideWhenEmpty
        />
      </div>
    </SubPageShell>
  );
}
