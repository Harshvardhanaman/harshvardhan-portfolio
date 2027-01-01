import { Suspense } from "react";
import { ExplodedProjectView } from "@/components/ExplodedProjectView";
import { PhotoGallery } from "@/components/PhotoGallery";
import { SubPageShell } from "@/components/SubPageShell";
import { type CmsProject, fetchCmsProjects, isSafeHref } from "@/lib/portfolioCms";
import {
  EXTRA_PROJECTS,
  FLAGSHIP_PROJECTS,
  type ProjectItem,
  type ProjectLayer,
  type ProjectLink,
} from "@/lib/siteData";

function mapCmsProject(p: CmsProject, staticPool: ProjectItem[]): ProjectItem {
  const validStatus: ProjectItem["status"] =
    p.status === "In Progress" || p.status === "Upcoming" ? p.status : "Live";
  const exactFallback = staticPool.find((sp) => sp.slug === p.slug);

  const layers: ProjectLayer[] = [];
  if (p.layer_1_title?.trim() && p.layer_1_detail?.trim()) {
    layers.push({
      stage: p.layer_1_stage?.trim() || "Foundation",
      title: p.layer_1_title.trim(),
      detail: p.layer_1_detail.trim(),
    });
  }
  if (p.layer_2_title?.trim() && p.layer_2_detail?.trim()) {
    layers.push({
      stage: p.layer_2_stage?.trim() || "Core Experience",
      title: p.layer_2_title.trim(),
      detail: p.layer_2_detail.trim(),
    });
  }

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
    layers: layers.length > 0 ? layers : exactFallback ? [...exactFallback.layers] : [],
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
    <div className="space-y-12">
      {items.map((project) => (
        <ExplodedProjectView key={project.slug} project={project} defaultExploded={false} />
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
