"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, RotateCcw } from "lucide-react";
import { CinemaIntro, REPLAY_INTRO_EVENT } from "@/components/CinemaIntro";
import { CinemaPhoto } from "@/components/CinemaPhoto";
import { ExplodedProjectView } from "@/components/ExplodedProjectView";
import { SiteHeader } from "@/components/SiteHeader";
import {
  type CmsProject,
  type CmsSiteSettings,
  DEFAULT_SITE_SETTINGS,
  extractProjectLayers,
} from "@/lib/portfolioCms";
import {
  FLAGSHIP_PROJECTS,
  type ProjectItem,
  type ProjectLink,
  SITE_CHAPTERS,
} from "@/lib/siteData";

gsap.registerPlugin(ScrollTrigger);

function isSafeExternalUrl(raw: string | null | undefined): raw is string {
  if (!raw) return false;
  try {
    const u = new URL(raw);
    return u.protocol === "https:" || u.protocol === "http:";
  } catch {
    return false;
  }
}

function buildCmsLinks(p: CmsProject): ProjectLink[] {
  const links: ProjectLink[] = [];
  if (isSafeExternalUrl(p.live_url)) {
    links.push({ label: "Visit Live", href: p.live_url, external: true });
  }
  if (isSafeExternalUrl(p.github_url)) {
    links.push({ label: "GitHub", href: p.github_url, external: true });
  }
  if (isSafeExternalUrl(p.linkedin_url)) {
    links.push({ label: "LinkedIn", href: p.linkedin_url, external: true });
  }
  if (isSafeExternalUrl(p.social_url)) {
    links.push({
      label: p.social_label?.trim() || "Featured Post",
      href: p.social_url,
      external: true,
    });
  }
  if (p.case_study_md?.trim()) {
    links.push({ label: "Read Overview", href: `/projects/${p.slug}`, external: false });
  }
  return links;
}

export function HomeCinema() {
  const heroRef = useRef<HTMLElement | null>(null);
  const portraitRigRef = useRef<HTMLDivElement | null>(null);
  const rimGlowRef = useRef<HTMLDivElement | null>(null);
  const [siteCopy, setSiteCopy] = useState<CmsSiteSettings>(DEFAULT_SITE_SETTINGS);
  const [flagshipProjects, setFlagshipProjects] = useState<readonly ProjectItem[]>(
    FLAGSHIP_PROJECTS
  );
  const [portraitSrc, setPortraitSrc] = useState("/images/harsh-portrait.png");
  const [portraitReady, setPortraitReady] = useState(false);
  const [showFloatingHarvish, setShowFloatingHarvish] = useState(false);

  const camRef = useRef({ tx: 0, ty: 0, cx: 0, cy: 0 });

  useEffect(() => {
    let cancelled = false;
    async function loadSettings() {
      try {
        const res = await fetch("/api/portfolio/settings", { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as { live?: boolean; settings?: CmsSiteSettings };
        if (!cancelled && data.live && data.settings) {
          setSiteCopy(data.settings);
        }
      } catch {
        // Keep starter defaults silently.
      }
    }
    loadSettings();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function loadLiveProjects() {
      try {
        const res = await fetch("/api/portfolio/projects", { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as { live?: boolean; items?: CmsProject[] };
        if (!data.live || !Array.isArray(data.items) || data.items.length === 0) return;

        const flagged = data.items.filter((p) => p.is_flagship);
        const source = flagged.length > 0 ? flagged : data.items.slice(0, 3);

        const mapped: ProjectItem[] = source.map((p) => {
          const validStatus: ProjectItem["status"] =
            p.status === "In Progress" || p.status === "Upcoming" ? p.status : "Live";
          const exactFallback = FLAGSHIP_PROJECTS.find((fp) => fp.slug === p.slug);
          const cmsLayers = extractProjectLayers(p);

          return {
            numeral: p.roman || exactFallback?.numeral || "I",
            slug: p.slug,
            title: p.title,
            role: p.role,
            focus: p.stack,
            summary: p.summary,
            image: p.cover_url || `/images/project-${p.slug}.jpg`,
            status: validStatus,
            layers: cmsLayers,
            links: buildCmsLinks(p),
          };
        });

        if (!cancelled && mapped.length > 0) {
          setFlagshipProjects(mapped);
          window.setTimeout(() => ScrollTrigger.refresh(), 120);
        }
      } catch {
        // Keep starter defaults silently.
      }
    }
    loadLiveProjects();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function loadLatestPortrait() {
      try {
        const res = await fetch("/api/media/gallery?folder=portraits", { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as {
          items?: Array<{ fullUrl: string; isVideo: boolean }>;
        };
        const latest = (data.items || []).find((item) => !item.isVideo && item.fullUrl);
        if (!cancelled && latest) {
          setPortraitSrc(latest.fullUrl);
          setPortraitReady(false);
        }
      } catch {
        // Keep local fallback quietly.
      }
    }
    loadLatestPortrait();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const onScroll = () => {
      setShowFloatingHarvish(window.scrollY > window.innerHeight * 0.55);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    let rafId = 0;

    const tick = () => {
      const c = camRef.current;
      c.cx += (c.tx - c.cx) * 0.065;
      c.cy += (c.ty - c.cy) * 0.065;

      const rig = portraitRigRef.current;
      if (rig) {
        rig.style.setProperty("--cam-x", c.cx.toFixed(4));
        rig.style.setProperty("--cam-y", c.cy.toFixed(4));
        rig.style.setProperty("--cam-rot-y", (c.cx * 4.5).toFixed(3));
        rig.style.setProperty("--cam-rot-x", (-c.cy * 3.2).toFixed(3));
      }

      const rim = rimGlowRef.current;
      if (rim) {
        rim.style.setProperty("--cam-x", c.cx.toFixed(4));
        rim.style.setProperty("--cam-y", c.cy.toFixed(4));
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  useEffect(() => {
    const heroEl = heroRef.current;
    if (!heroEl) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    let ctx: gsap.Context | null = null;
    let raf2 = 0;

    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        ctx = gsap.context(() => {
          gsap.to(".hero-type-plane", {
            yPercent: -14,
            opacity: 0.24,
            ease: "none",
            scrollTrigger: {
              trigger: heroEl,
              start: "top top",
              end: "bottom top",
              scrub: 0.5,
            },
          });

          gsap.to(".hero-portrait-scroll", {
            yPercent: 10,
            xPercent: 4,
            scale: 1.1,
            ease: "none",
            scrollTrigger: {
              trigger: heroEl,
              start: "top top",
              end: "bottom top",
              scrub: 0.5,
            },
          });
        }, heroEl);
      });
    });

    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
      ctx?.revert();
    };
  }, []);

  const handleHeroPointerMove = (event: React.PointerEvent<HTMLElement>) => {
    if (event.pointerType !== "mouse") return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    camRef.current.tx = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
    camRef.current.ty = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
  };

  const handleHeroPointerLeave = () => {
    camRef.current.tx = 0;
    camRef.current.ty = 0;
  };

  const fullHeroAlt = `${siteCopy.hero_first_name} ${siteCopy.hero_last_name}`.trim();

  return (
    <div className="relative z-10 min-h-screen w-full overflow-x-clip">
      <CinemaIntro portraitSrc={portraitSrc} />
      <SiteHeader activeRoute="/" />

      {/* ACT I — FULL-BLEED LOW-KEY HERO */}
      <section
        id="act-hero"
        ref={heroRef}
        onPointerMove={handleHeroPointerMove}
        onPointerLeave={handleHeroPointerLeave}
        className="relative isolate flex min-h-svh w-full flex-col justify-between overflow-hidden"
      >
        <div
          className="hero-lowkey-vignette pointer-events-none absolute inset-0 z-1"
          aria-hidden="true"
        />

        <div className="hero-portrait-scroll portrait-camera-stage pointer-events-none absolute inset-x-0 bottom-0 z-4 flex h-[54svh] items-end justify-center lg:inset-x-auto lg:inset-y-0 lg:right-0 lg:h-full lg:w-[46vw] lg:max-w-[660px] lg:justify-end lg:pr-[4vw] lg:pt-16">
          {portraitReady && (
            <div
              ref={rimGlowRef}
              aria-hidden="true"
              className="portrait-rim-glow pointer-events-none absolute inset-0"
            />
          )}

          <div
            ref={portraitRigRef}
            className="portrait-camera-rig relative h-full w-full max-w-[540px] lg:h-[88svh] lg:max-w-[620px]"
          >
            <div className="portrait-breathe h-full w-full">
              <CinemaPhoto
                key={portraitSrc}
                src={portraitSrc}
                alt={fullHeroAlt}
                variant="cutout"
                priority
                onReadyChange={setPortraitReady}
                className="h-full w-full"
                imgClassName="lg:object-right-bottom"
              />
            </div>
          </div>
        </div>

        <div className="hero-type-plane wrap relative z-6 flex flex-1 flex-col items-center justify-center pt-24 pb-44 text-center lg:items-start lg:justify-center lg:pt-20 lg:pb-0 lg:text-left">
          <h1 className="t-display scene-type-behind whitespace-nowrap text-(--ink)">
            {siteCopy.hero_first_name}
            {siteCopy.hero_last_name ? (
              <>
                {" "}
                <span className="italic text-(--accent)">{siteCopy.hero_last_name}</span>
              </>
            ) : null}
          </h1>
          <div className="mt-6 h-px w-40 bg-linear-to-r from-(--accent) to-transparent lg:w-56" />
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-5 h-[32svh] bg-linear-to-t from-(--bg) via-(--bg)/50 to-transparent"
        />

        <div className="wrap relative z-10 flex w-full items-center justify-between gap-4 pb-8">
          <span className="t-label text-(--ink-muted)">{siteCopy.hero_location}</span>
          <a href="#act-work" className="t-label editorial-cta">
            {siteCopy.hero_cta_label}
          </a>
        </div>
      </section>

      {/* ACT II — SELECTED WORK (Spinning 3D Cards + Unlimited Auto-Scroll Layers) */}
      <section
        id="act-work"
        className="relative z-20 border-t border-(--line) bg-(--bg)/90 py-24 sm:py-32"
      >
        <div className="wrap space-y-16">
          <div className="flex flex-wrap items-end justify-between gap-6" data-cam="mid">
            <div className="space-y-4">
              <p className="t-label text-(--accent)">{siteCopy.work_eyebrow}</p>
              <h2 className="t-heading text-(--ink)">{siteCopy.work_heading}</h2>
            </div>

            <Link href="/projects" className="t-label editorial-cta">
              <span>All Projects</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="space-y-16">
            {flagshipProjects.map((project) => (
              <ExplodedProjectView key={project.slug} project={project} />
            ))}
          </div>
        </div>
      </section>

      {/* ACT III — CHAPTER DIRECTORY */}
      <section
        id="act-chapters"
        className="relative z-20 border-t border-(--line) bg-(--bg) py-24 sm:py-32"
      >
        <div className="wrap space-y-12">
          <div className="max-w-2xl space-y-4" data-cam="mid">
            <p className="t-label text-(--accent)">{siteCopy.archive_eyebrow}</p>
            <h2 className="t-heading text-(--ink)">{siteCopy.archive_heading}</h2>
            {siteCopy.archive_subtitle && (
              <p className="t-body text-(--ink-muted)">{siteCopy.archive_subtitle}</p>
            )}
          </div>

          <div className="plate overflow-hidden rounded-xl" data-cam="mid">
            {SITE_CHAPTERS.map((chapter, idx) => (
              <Link
                key={chapter.numeral}
                href={chapter.href}
                data-hover-sound="true"
                className={`ledger-row group relative block p-6 transition-colors hover:bg-(--surface-elevated) sm:p-8 ${
                  idx < SITE_CHAPTERS.length - 1 ? "border-b border-(--line)" : ""
                }`}
              >
                <div className="grid grid-cols-1 items-baseline gap-4 md:grid-cols-12">
                  <span className="t-label text-(--accent) md:col-span-2">{chapter.numeral}</span>
                  <h3 className="t-heading text-(--ink) transition-transform duration-300 group-hover:translate-x-2 md:col-span-4">
                    {chapter.title}
                  </h3>
                  <p className="t-body text-(--ink-muted) md:col-span-5">{chapter.detail}</p>
                  <div className="flex justify-start md:col-span-1 md:justify-end">
                    <ArrowUpRight className="h-5 w-5 text-(--ink-muted) transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-(--accent)" />
                  </div>
                </div>
                <span className="ledger-accent-line" aria-hidden="true" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <a
        href={siteCopy.harvish_url}
        target="_blank"
        rel="noreferrer"
        aria-label="Speak with Harvish"
        className={`btn-outline t-label fixed bottom-6 right-6 z-40 transition-all duration-300 ${
          showFloatingHarvish
            ? "pointer-events-auto translate-y-0 opacity-100"
            : "pointer-events-none translate-y-4 opacity-0"
        }`}
      >
        <span className="h-2 w-2 rounded-full bg-(--accent)" />
        <span>Harvish</span>
      </a>

      <footer className="relative z-20 border-t border-(--line) bg-(--bg) py-12">
        <div className="wrap flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <span className="t-label text-(--ink-muted)">{siteCopy.footer_text}</span>
          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent(REPLAY_INTRO_EVENT))}
            className="t-label inline-flex cursor-pointer items-center gap-2 text-(--ink-muted) transition-colors hover:text-(--accent)"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Replay Intro</span>
          </button>
        </div>
      </footer>
    </div>
  );
}
