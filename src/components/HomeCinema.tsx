"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, RotateCcw } from "lucide-react";
import { CinemaIntro, REPLAY_INTRO_EVENT } from "@/components/CinemaIntro";
import { CinemaPhoto } from "@/components/CinemaPhoto";
import { FlipText } from "@/components/FlipText";
import { SiteHeader } from "@/components/SiteHeader";
import { BladeDivider, BladeStar, StealthCrest } from "@/components/BatEmblems";
import { FLAGSHIP_PROJECTS, type ProjectItem, SITE_CHAPTERS } from "@/lib/siteData";
import { soundEngine } from "@/lib/soundEngine";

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
  const rootRef = useRef<HTMLDivElement | null>(null);
  const pinSectionRef = useRef<HTMLElement | null>(null);
  const pinStageRef = useRef<HTMLDivElement | null>(null);
  const reelTrackRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const activeReelRef = useRef(0);
  const [activeReel, setActiveReel] = useState(0);
  const [flagshipProjects, setFlagshipProjects] = useState<readonly ProjectItem[]>(
    FLAGSHIP_PROJECTS
  );
  const [portraitSrc, setPortraitSrc] = useState("/images/harsh-portrait.png");
  const [portraitReady, setPortraitReady] = useState(false);
  const [showFloatingHarvish, setShowFloatingHarvish] = useState(false);

  // Pull live Flagship Builds from Harvish CMS via same-origin proxy (falls back to siteData.ts).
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

          return {
            roman: p.roman || "I",
            slug: p.slug,
            title: p.title,
            role: p.role,
            stack: p.stack,
            summary: p.summary,
            image: p.cover_url || `/images/project-${p.slug}.jpg`,
            href: validLive ? (p.live_url as string) : "/projects",
            external: validLive,
            cta: validLive ? "Open Live" : "View Arsenal",
            status: validStatus,
          };
        });

        if (!cancelled && mapped.length > 0) {
          setFlagshipProjects(mapped);
          window.setTimeout(() => ScrollTrigger.refresh(), 120);
        }
      } catch {
        // Keep static defaults cleanly if CMS is offline or waking up.
      }
    }
    loadLiveProjects();
    return () => {
      cancelled = true;
    };
  }, []);

  // Pull the latest portrait uploaded to ImageKit /portraits (falls back to local PNG).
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
      setShowFloatingHarvish(window.scrollY > window.innerHeight * 0.42);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const mm = gsap.matchMedia();
    let raf2 = 0;

    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        mm.add(
          {
            motion: "(prefers-reduced-motion: no-preference)",
            desktop: "(min-width: 1024px)",
          },
          (context) => {
            const { motion, desktop } = context.conditions ?? {};
            if (!motion) return;

            if (desktop && pinSectionRef.current && pinStageRef.current && reelTrackRef.current) {
              const track = reelTrackRef.current;
              const plates = gsap.utils.toArray<HTMLElement>(".film-plate", track);

              const getDistance = () =>
                Math.max(0, track.scrollWidth - window.innerWidth + 80);

              const updateDepth = (progress: number) => {
                const count = Math.max(1, plates.length - 1);
                const centerFloat = progress * count;
                const nearest = Math.min(plates.length - 1, Math.round(centerFloat));

                if (nearest !== activeReelRef.current) {
                  activeReelRef.current = nearest;
                  setActiveReel(nearest);
                  soundEngine.playReelTick();
                }

                if (progressBarRef.current) {
                  progressBarRef.current.style.transform = `scaleX(${Math.max(0.08, progress).toFixed(4)})`;
                }

                plates.forEach((plate, idx) => {
                  const abs = Math.min(1.4, Math.abs(idx - centerFloat));
                  gsap.set(plate, {
                    scale: 1 - abs * 0.045,
                    opacity: Math.max(0.45, 1 - abs * 0.4),
                  });
                });
              };

              updateDepth(0);

              if (plates.length > 1) {
                gsap.to(track, {
                  x: () => -getDistance(),
                  ease: "none",
                  scrollTrigger: {
                    trigger: pinStageRef.current,
                    pin: true,
                    pinSpacing: true,
                    anticipatePin: 1,
                    start: "top top",
                    end: () => `+=${Math.max(600, getDistance())}`,
                    scrub: 0.6,
                    invalidateOnRefresh: true,
                    onUpdate: (self) => updateDepth(self.progress),
                  },
                });
              }
            } else {
              gsap.utils.toArray<HTMLElement>(".film-plate").forEach((plate, idx) => {
                gsap.fromTo(
                  plate,
                  { y: 28, opacity: 0 },
                  {
                    y: 0,
                    opacity: 1,
                    duration: 0.7,
                    ease: "power3.out",
                    clearProps: "transform,opacity",
                    scrollTrigger: {
                      trigger: plate,
                      start: "top 90%",
                      once: true,
                      onEnter: () => {
                        if (activeReelRef.current !== idx) {
                          activeReelRef.current = idx;
                          setActiveReel(idx);
                          soundEngine.playReelTick();
                        }
                      },
                    },
                  }
                );
              });
            }

            if (document.fonts && document.fonts.ready) {
              document.fonts.ready.then(() => ScrollTrigger.refresh()).catch(() => {});
            }
          },
          rootRef
        );
      });
    });

    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
      mm.revert();
    };
  }, [flagshipProjects.length]);

  const handleSurfaceSpotlight = (event: React.MouseEvent<HTMLElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    event.currentTarget.style.setProperty("--mx", `${x.toFixed(1)}%`);
    event.currentTarget.style.setProperty("--my", `${y.toFixed(1)}%`);
  };

  return (
    <div ref={rootRef} className="kevlar-surface relative min-h-screen w-full overflow-x-clip">
      <CinemaIntro portraitSrc={portraitSrc} />
      <SiteHeader activeRoute="/" />

      {/* ACT I — COMPACT PURE HERO */}
      <section
        id="act-hero"
        className="relative z-10 isolate flex h-[74svh] min-h-[450px] max-h-[680px] flex-col items-center justify-end overflow-hidden bg-(--bg) pb-12 pt-16 sm:pb-14"
      >
        {portraitReady && (
          <div
            aria-hidden="true"
            className="portrait-radial-glow pointer-events-none absolute inset-x-0 bottom-0 z-2 mx-auto h-[520px] w-[520px] max-w-full"
          />
        )}

        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-4 flex h-full items-end justify-center pt-16">
          <div className="relative h-full w-full max-w-[540px]">
            <CinemaPhoto
              key={portraitSrc}
              src={portraitSrc}
              alt="Harshvardhan Aman cutout portrait"
              variant="cutout"
              priority
              onReadyChange={setPortraitReady}
              className="h-full w-full"
            />
          </div>
        </div>

        {portraitReady && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-6 h-[44%] bg-linear-to-t from-(--bg) via-(--bg)/60 to-transparent"
          />
        )}

        <div className="relative z-10 flex w-full max-w-[94vw] flex-col items-center px-3 text-center">
          <h1 className="hero-name-line font-name whitespace-nowrap uppercase text-(--ink)">
            Harshvardhan Aman
          </h1>
          <div className="mt-4 flex w-40 items-center gap-3 text-(--accent) opacity-85 sm:w-56">
            <span className="h-[1.5px] flex-1 bg-linear-to-r from-transparent to-(--accent)" />
            <BladeStar className="h-3 w-3 shrink-0" />
            <span className="h-[1.5px] flex-1 bg-linear-to-l from-transparent to-(--accent)" />
          </div>
        </div>
      </section>

      {/* ACT II — PINNED HORIZONTAL ARSENAL GALLERY */}
      <section
        id="act-projects"
        ref={pinSectionRef}
        className="relative z-20 isolate border-t border-(--line) bg-(--bg-soft) transition-colors duration-700"
      >
        <div
          ref={pinStageRef}
          className="relative flex min-h-[92svh] flex-col justify-center overflow-x-clip py-16 lg:py-12"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-all duration-1000"
            style={{
              background: `radial-gradient(ellipse 46% 52% at ${26 + activeReel * 24}% 50%, var(--stage-glow), transparent 72%)`,
            }}
          />

          <div className="wrap relative z-10 mb-7 flex flex-wrap items-end justify-between gap-4 pt-4 lg:pt-6">
            <div>
              <div className="mb-2 flex items-center gap-3">
                <BladeStar className="h-3.5 w-3.5 text-(--accent)" />
                <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-(--accent)">
                  Primary Systems
                </p>
              </div>
              <FlipText
                as="h2"
                className="font-name text-4xl uppercase tracking-[0.06em] text-(--ink) sm:text-5xl"
                mode="slide"
                text="Flagship Builds"
                trigger="scroll"
              />
            </div>

            <div className="hidden items-center gap-5 lg:flex">
              <div className="flex items-baseline gap-2 font-display text-xl text-(--ink)">
                <span className="text-(--accent)">
                  {flagshipProjects[activeReel]?.roman ?? "I"}
                </span>
                <span className="text-xs text-(--ink-faint)">/</span>
                <span className="text-sm text-(--ink-muted)">
                  {String(flagshipProjects.length).padStart(2, "0")}
                </span>
              </div>
              <Link href="/projects" className="editorial-cta">
                <span>All Projects</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          <div
            ref={reelTrackRef}
            className="reel-track relative z-10 flex flex-col gap-10 lg:w-max lg:flex-row lg:items-center lg:gap-12"
          >
            {flagshipProjects.map((project, idx) => {
              const isActive = idx === activeReel;
              return (
                <article
                  key={project.slug}
                  data-active={isActive ? "true" : "false"}
                  data-hover-sound="true"
                  onMouseMove={handleSurfaceSpotlight}
                  className="film-plate armor-plate group relative w-full lg:w-[min(56vw,680px)] lg:shrink-0"
                >
                  <div
                    className="surface-spotlight pointer-events-none absolute inset-0 z-10"
                    aria-hidden="true"
                  />

                  <div className="relative z-20 mb-4 flex flex-wrap items-center justify-between gap-2 text-[10.5px] font-semibold uppercase tracking-[0.2em] text-(--ink-faint)">
                    <span className="flex items-center gap-2.5">
                      <BladeStar className="h-3 w-3 text-(--accent)" />
                      <span className="font-display text-xs text-(--accent)">
                        {project.roman}
                      </span>
                      <span>{project.role}</span>
                    </span>
                    <span className="hidden text-(--ink-muted) sm:inline">
                      {project.stack}
                    </span>
                  </div>

                  <div className="relative z-20 overflow-hidden border border-(--line)">
                    <CinemaPhoto
                      src={project.image}
                      alt={project.title}
                      plateNumber={project.roman}
                      className="aspect-video max-h-[38vh] w-full"
                      imgClassName="grayscale-[28%] contrast-[1.05] transition-all duration-700 group-hover:scale-[1.03] group-hover:grayscale-0"
                    />
                    <div
                      className="plate-sheen pointer-events-none absolute inset-0"
                      aria-hidden="true"
                    />
                  </div>

                  <div className="relative z-20 mt-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <div className="min-w-0 max-w-md">
                      <h3 className="font-name text-3xl uppercase tracking-[0.04em] text-(--ink)">
                        {project.title}
                      </h3>
                      <p className="mt-1.5 text-[14px] leading-relaxed text-(--ink-muted)">
                        {project.summary}
                      </p>
                    </div>

                    {project.external ? (
                      <a
                        href={project.href}
                        target="_blank"
                        rel="noreferrer"
                        className="editorial-cta group/cta shrink-0"
                      >
                        <span>{project.cta}</span>
                        <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover/cta:-translate-y-0.5 group-hover/cta:translate-x-0.5" />
                      </a>
                    ) : (
                      <Link href={project.href} className="editorial-cta group/cta shrink-0">
                        <span>{project.cta}</span>
                        <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover/cta:-translate-y-0.5 group-hover/cta:translate-x-0.5" />
                      </Link>
                    )}
                  </div>
                </article>
              );
            })}
          </div>

          <div className="wrap relative z-10 mt-7 hidden items-center gap-5 lg:flex">
            <div className="h-px w-full max-w-md overflow-hidden bg-(--line)">
              <div
                ref={progressBarRef}
                className="h-full origin-left bg-(--accent)"
                style={{ transform: "scaleX(0.08)" }}
              />
            </div>
            <span className="text-[10.5px] uppercase tracking-[0.24em] text-(--ink-faint)">
              Scroll to cycle builds
            </span>
          </div>
        </div>
      </section>

      {/* ACT III — COMPLETE SITE DOSSIER */}
      <section
        id="act-journey"
        className="relative z-30 isolate border-t border-(--line) bg-(--bg) py-20 transition-colors duration-700 lg:py-28"
      >
        <div className="wrap">
          <BladeDivider className="mb-12" />

          <div className="mb-10 max-w-3xl">
            <div className="mb-3 flex items-center gap-3">
              <BladeStar className="h-3.5 w-3.5 text-(--accent)" />
              <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-(--accent)">
                Complete Index
              </p>
            </div>
            <FlipText
              as="h2"
              className="font-name text-4xl uppercase tracking-[0.06em] text-(--ink) sm:text-5xl"
              mode="slide"
              text="Every Chapter Mapped"
              trigger="scroll"
            />
            <p className="mt-3.5 max-w-2xl text-[15.5px] leading-relaxed text-(--ink-muted)">
              Manage projects, photos, journal dispatches, and timeline milestones directly from
              your private Harvish Admin Center—updates stream straight here without redeploying.
            </p>
          </div>

          <div id="act-archive" className="border-t border-(--line-strong)">
            {SITE_CHAPTERS.map((chapter) => (
              <Link
                key={chapter.roman}
                href={chapter.href}
                data-cine="row"
                data-hover-sound="true"
                onMouseMove={handleSurfaceSpotlight}
                className="ledger-row group relative block overflow-hidden border-b border-(--line) py-7 transition-colors duration-300"
              >
                <div
                  className="surface-spotlight pointer-events-none absolute inset-0"
                  aria-hidden="true"
                />
                <div className="relative z-10 grid grid-cols-1 items-baseline gap-3 md:grid-cols-12">
                  <span className="inline-flex items-center gap-2.5 font-display text-lg text-(--accent) md:col-span-2">
                    <BladeStar className="h-3 w-3 opacity-80" />
                    {chapter.roman}
                  </span>
                  <h3 className="font-name text-2xl uppercase tracking-[0.04em] text-(--ink) transition-transform duration-300 group-hover:translate-x-2 md:col-span-4">
                    {chapter.title}
                  </h3>
                  <p className="text-[14.5px] leading-relaxed text-(--ink-muted) md:col-span-4">
                    {chapter.detail}
                  </p>
                  <div className="flex items-center justify-between gap-3 md:col-span-2 md:justify-end">
                    <span className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-(--accent)/85">
                      {chapter.count}
                    </span>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-(--ink-faint) transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-(--accent)" />
                  </div>
                </div>
                <span className="ledger-gold-line" aria-hidden="true" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <a
        href="https://harvish.onrender.com"
        target="_blank"
        rel="noreferrer"
        aria-label="Ask Harvish AI Representative"
        className={`armor-pill fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-(--ink) shadow-2xl transition-all duration-300 hover:-translate-y-0.5 hover:border-(--accent) hover:text-(--accent) ${
          showFloatingHarvish
            ? "pointer-events-auto translate-y-0 opacity-100"
            : "pointer-events-none translate-y-3 opacity-0"
        }`}
      >
        <BladeStar className="h-3.5 w-3.5 text-(--accent)" />
        <span>Harvish</span>
      </a>

      <footer className="relative z-30 border-t border-(--line) bg-(--bg) py-9">
        <div className="wrap flex flex-col items-start justify-between gap-4 text-[11px] uppercase tracking-[0.2em] text-(--ink-faint) sm:flex-row sm:items-center">
          <span className="inline-flex items-center gap-2.5">
            <StealthCrest className="h-3.5 w-6 text-(--accent)/80" />
            <span>© 2026 Harshvardhan Aman</span>
          </span>
          <div className="flex flex-wrap items-center gap-6">
            <Link
              href="/upload"
              className="uppercase tracking-[0.2em] transition-colors hover:text-(--accent)"
            >
              Media Studio
            </Link>
            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent(REPLAY_INTRO_EVENT))}
              className="inline-flex cursor-pointer items-center gap-2 uppercase tracking-[0.2em] transition-colors hover:text-(--accent)"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Replay Opening</span>
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
