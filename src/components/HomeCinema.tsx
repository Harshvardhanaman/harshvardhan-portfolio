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
import { FLAGSHIP_PROJECTS, type ProjectItem, SITE_CHAPTERS } from "@/lib/siteData";

gsap.registerPlugin(ScrollTrigger);

interface CmsProjectDto {
  roman: string;
  slug: string;
  title: string;
  role: string;
  stack: string;
  status: string;
  is_flagship: boolean;
  cover_url: string | null;
  live_url: string | null;
  summary: string;
}

function isSafeExternalUrl(raw: string | null): raw is string {
  if (!raw) return false;
  try {
    const u = new URL(raw);
    return u.protocol === "https:" || u.protocol === "http:";
  } catch {
    return false;
  }
}

export function HomeCinema() {
  const heroRef = useRef<HTMLElement | null>(null);
  const [flagshipProjects, setFlagshipProjects] = useState<readonly ProjectItem[]>(
    FLAGSHIP_PROJECTS
  );
  const [portraitSrc, setPortraitSrc] = useState("/images/harsh-portrait.png");
  const [portraitReady, setPortraitReady] = useState(false);
  const [showFloatingHarvish, setShowFloatingHarvish] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function loadLiveProjects() {
      try {
        const res = await fetch("/api/portfolio/projects", { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as { live?: boolean; items?: CmsProjectDto[] };
        if (!data.live || !Array.isArray(data.items) || data.items.length === 0) return;

        const flagged = data.items.filter((p) => p.is_flagship);
        const source = flagged.length > 0 ? flagged : data.items.slice(0, 3);

        const mapped: ProjectItem[] = source.map((p) => {
          const validLive = isSafeExternalUrl(p.live_url);
          const validStatus: ProjectItem["status"] =
            p.status === "In Progress" || p.status === "Upcoming" ? p.status : "Live";
          const fallbackMatch =
            FLAGSHIP_PROJECTS.find((fp) => fp.slug === p.slug) ?? FLAGSHIP_PROJECTS[0];

          return {
            numeral: p.roman || fallbackMatch.numeral,
            slug: p.slug,
            title: p.title,
            role: p.role,
            focus: p.stack,
            summary: p.summary,
            image: p.cover_url || `/images/project-${p.slug}.jpg`,
            href: validLive ? (p.live_url as string) : "/projects",
            external: validLive,
            cta: validLive ? "Visit Live" : "Explore Work",
            status: validStatus,
            layers: fallbackMatch.layers,
          };
        });

        if (!cancelled && mapped.length > 0) {
          setFlagshipProjects(mapped);
          window.setTimeout(() => ScrollTrigger.refresh(), 120);
        }
      } catch {
        // Keep defaults quietly.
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

  // Scroll Camera depth separation on the full-bleed Hero.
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
            yPercent: 24,
            scale: 0.94,
            opacity: 0.28,
            ease: "none",
            scrollTrigger: {
              trigger: heroEl,
              start: "top top",
              end: "bottom top",
              scrub: 0.5,
            },
          });

          gsap.to(".hero-subject-plane", {
            yPercent: 8,
            scale: 1.03,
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

  return (
    <div className="relative z-10 min-h-screen w-full overflow-x-clip">
      <CinemaIntro portraitSrc={portraitSrc} />
      <SiteHeader activeRoute="/" />

      {/* ACT I — FULL-BLEED LOW-KEY HERO (Over Gotham Starfield / Clouds) */}
      <section
        id="act-hero"
        ref={heroRef}
        className="relative isolate flex min-h-svh w-full flex-col items-center justify-end overflow-hidden"
      >
        <div className="hero-lowkey-vignette pointer-events-none absolute inset-0 z-1" aria-hidden="true" />

        {/* Monumental Type Sitting INSIDE the Scene Behind the Subject */}
        <div className="hero-type-plane pointer-events-none absolute inset-x-0 top-[24%] z-2 flex flex-col items-center px-4 text-center sm:top-[22%]">
          <h1 className="t-display scene-type-behind whitespace-nowrap text-(--ink)">
            Harshvardhan
          </h1>
          <p className="t-display scene-type-behind italic text-(--accent)">
            Aman
          </p>
        </div>

        {/* Crisp Backlight Only When Real Portrait Loads */}
        {portraitReady && (
          <div
            aria-hidden="true"
            className="portrait-radial-glow pointer-events-none absolute inset-x-0 bottom-0 z-3 mx-auto h-[540px] w-[540px] max-w-full"
          />
        )}

        <div className="hero-subject-plane pointer-events-none absolute inset-x-0 bottom-0 z-4 flex h-[86svh] items-end justify-center pt-16">
          <div className="relative h-full w-full max-w-[640px]">
            <CinemaPhoto
              key={portraitSrc}
              src={portraitSrc}
              alt="Portrait of Harshvardhan Aman"
              variant="cutout"
              priority
              onReadyChange={setPortraitReady}
              className="h-full w-full"
            />
          </div>
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-5 h-[36svh] bg-linear-to-t from-(--bg) via-(--bg)/55 to-transparent"
        />

        <div className="wrap relative z-10 flex w-full items-center justify-between gap-4 pb-8">
          <span className="t-label text-(--ink-muted)">Patna · Bihar</span>
          <a href="#act-work" className="t-label editorial-cta">
            Scroll to explore
          </a>
        </div>
      </section>

      {/* ACT II — SELECTED WORK WITH CURSOR & SCROLL EXPLODED VIEW */}
      <section id="act-work" className="relative z-20 border-t border-(--line) bg-(--bg)/90 py-24 sm:py-32">
        <div className="wrap space-y-12">
          <div className="flex flex-wrap items-end justify-between gap-6" data-cam="mid">
            <div className="space-y-4">
              <p className="t-label text-(--accent)">Selected Work</p>
              <h2 className="t-heading text-(--ink)">
                Hover or scroll through any build to unlayer it.
              </h2>
            </div>

            <Link href="/projects" className="t-label editorial-cta">
              <span>All Projects</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="space-y-12">
            {flagshipProjects.map((project) => (
              <ExplodedProjectView
                key={project.slug}
                project={project}
                defaultExploded={false}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ACT III — CLEAN MATTE CHAPTER DIRECTORY */}
      <section id="act-chapters" className="relative z-20 border-t border-(--line) bg-(--bg) py-24 sm:py-32">
        <div className="wrap space-y-12">
          <div className="max-w-2xl space-y-4" data-cam="mid">
            <p className="t-label text-(--accent)">Archive</p>
            <h2 className="t-heading text-(--ink)">
              Every chapter, organized in quiet space.
            </h2>
            <p className="t-body text-(--ink-muted)">
              Step through engineering builds, IIT Patna campus photographs, travel frames,
              timeline milestones, and written reflections.
            </p>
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
        href="https://harvish.onrender.com"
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
          <span className="t-label text-(--ink-muted)">Harshvardhan Aman · 2027</span>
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
