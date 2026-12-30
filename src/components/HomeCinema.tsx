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
import { FLAGSHIP_PROJECTS, SITE_CHAPTERS } from "@/lib/siteData";
import { soundEngine } from "@/lib/soundEngine";

gsap.registerPlugin(ScrollTrigger);

export function HomeCinema() {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const pinSectionRef = useRef<HTMLElement | null>(null);
  const pinStageRef = useRef<HTMLDivElement | null>(null);
  const reelTrackRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const activeReelRef = useRef(0);
  const [activeReel, setActiveReel] = useState(0);
  const [portraitSrc, setPortraitSrc] = useState("/images/harsh-portrait.png");
  const [portraitReady, setPortraitReady] = useState(false);
  const [showFloatingHarvish, setShowFloatingHarvish] = useState(false);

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

    const raf1 = requestAnimationFrame(() => {
      const raf2 = requestAnimationFrame(() => {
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
                const centerFloat = progress * (plates.length - 1);
                const nearest = Math.round(centerFloat);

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
      return () => cancelAnimationFrame(raf2);
    });

    return () => {
      cancelAnimationFrame(raf1);
      mm.revert();
    };
  }, []);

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
        className="relative z-10 isolate flex h-[74svh] min-h-[450px] max-h-[680px] flex-col items-center justify-end overflow-hidden bg-[var(--bg)] pb-12 pt-16 sm:pb-14"
      >
        {portraitReady && (
          <div
            aria-hidden="true"
            className="portrait-radial-glow pointer-events-none absolute inset-x-0 bottom-0 z-[2] mx-auto h-[520px] w-[520px] max-w-full"
          />
        )}

        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[4] flex h-full items-end justify-center pt-16">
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
            className="pointer-events-none absolute inset-x-0 bottom-0 z-[6] h-[44%] bg-gradient-to-t from-[var(--bg)] via-[var(--bg)]/60 to-transparent"
          />
        )}

        <div className="relative z-10 flex w-full max-w-[94vw] flex-col items-center px-3 text-center">
          <h1 className="hero-name-line font-name whitespace-nowrap uppercase text-[var(--ink)]">
            Harshvardhan Aman
          </h1>
          <div className="mt-4 flex w-40 items-center gap-3 text-[var(--accent)] opacity-85 sm:w-56">
            <span className="h-[1.5px] flex-1 bg-gradient-to-r from-transparent to-[var(--accent)]" />
            <BladeStar className="h-3 w-3 shrink-0" />
            <span className="h-[1.5px] flex-1 bg-gradient-to-l from-transparent to-[var(--accent)]" />
          </div>
        </div>
      </section>

      {/* ACT II — PINNED HORIZONTAL ARSENAL GALLERY */}
      <section
        id="act-projects"
        ref={pinSectionRef}
        className="relative z-20 isolate border-t border-[var(--line)] bg-[var(--bg-soft)] transition-colors duration-700"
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
                <BladeStar className="h-3.5 w-3.5 text-[var(--accent)]" />
                <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[var(--accent)]">
                  Primary Systems
                </p>
              </div>
              <FlipText
                text="Flagship Builds"
                as="h2"
                mode="slide"
                trigger="scroll"
                className="font-name text-4xl uppercase tracking-[0.06em] text-[var(--ink)] sm:text-5xl"
              />
            </div>

            <div className="hidden items-center gap-5 lg:flex">
              <div className="flex items-baseline gap-2 font-display text-xl text-[var(--ink)]">
                <span className="text-[var(--accent)]">
                  {FLAGSHIP_PROJECTS[activeReel]?.roman ?? "I"}
                </span>
                <span className="text-xs text-[var(--ink-faint)]">/</span>
                <span className="text-sm text-[var(--ink-muted)]">III</span>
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
            {FLAGSHIP_PROJECTS.map((project, idx) => {
              const isActive = idx === activeReel;
              return (
                <article
                  key={project.roman}
                  data-active={isActive ? "true" : "false"}
                  data-hover-sound="true"
                  onMouseMove={handleSurfaceSpotlight}
                  className="film-plate armor-plate group relative w-full lg:w-[min(56vw,680px)] lg:shrink-0"
                >
                  <div
                    className="surface-spotlight pointer-events-none absolute inset-0 z-10"
                    aria-hidden="true"
                  />

                  <div className="relative z-20 mb-4 flex flex-wrap items-center justify-between gap-2 text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[var(--ink-faint)]">
                    <span className="flex items-center gap-2.5">
                      <BladeStar className="h-3 w-3 text-[var(--accent)]" />
                      <span className="font-display text-xs text-[var(--accent)]">
                        {project.roman}
                      </span>
                      <span>{project.role}</span>
                    </span>
                    <span className="hidden text-[var(--ink-muted)] sm:inline">
                      {project.stack}
                    </span>
                  </div>

                  <div className="relative z-20 overflow-hidden border border-[var(--line)]">
                    <CinemaPhoto
                      src={project.image}
                      alt={project.title}
                      plateNumber={project.roman}
                      className="aspect-[16/9] max-h-[38vh] w-full"
                      imgClassName="grayscale-[28%] contrast-[1.05] transition-all duration-700 group-hover:scale-[1.03] group-hover:grayscale-0"
                    />
                    <div
                      className="plate-sheen pointer-events-none absolute inset-0"
                      aria-hidden="true"
                    />
                  </div>

                  <div className="relative z-20 mt-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <div className="min-w-0 max-w-md">
                      <h3 className="font-name text-3xl uppercase tracking-[0.04em] text-[var(--ink)]">
                        {project.title}
                      </h3>
                      <p className="mt-1.5 text-[14px] leading-relaxed text-[var(--ink-muted)]">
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
            <div className="h-[1px] w-full max-w-md overflow-hidden bg-[var(--line)]">
              <div
                ref={progressBarRef}
                className="h-full origin-left bg-[var(--accent)]"
                style={{ transform: "scaleX(0.08)" }}
              />
            </div>
            <span className="text-[10.5px] uppercase tracking-[0.24em] text-[var(--ink-faint)]">
              Scroll to cycle builds
            </span>
          </div>
        </div>
      </section>

      {/* ACT III — COMPLETE SITE DOSSIER */}
      <section
        id="act-journey"
        className="relative z-30 isolate border-t border-[var(--line)] bg-[var(--bg)] py-20 transition-colors duration-700 lg:py-28"
      >
        <div className="wrap">
          <BladeDivider className="mb-12" />

          <div className="mb-10 max-w-3xl">
            <div className="mb-3 flex items-center gap-3">
              <BladeStar className="h-3.5 w-3.5 text-[var(--accent)]" />
              <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[var(--accent)]">
                Complete Index
              </p>
            </div>
            <FlipText
              text="Every Chapter Mapped"
              as="h2"
              mode="slide"
              trigger="scroll"
              className="font-name text-4xl uppercase tracking-[0.06em] text-[var(--ink)] sm:text-5xl"
            />
            <p className="mt-3.5 max-w-2xl text-[15.5px] leading-relaxed text-[var(--ink-muted)]">
              Photos uploaded in Media Studio grow automatically inside Campus, Travel, Projects,
              and Hero. Phase 3 wires full descriptions, blogs, and timelines into Harvish + Neon.
            </p>
          </div>

          <div id="act-archive" className="border-t border-[var(--line-strong)]">
            {SITE_CHAPTERS.map((chapter) => (
              <Link
                key={chapter.roman}
                href={chapter.href}
                data-cine="row"
                data-hover-sound="true"
                onMouseMove={handleSurfaceSpotlight}
                className="ledger-row group relative block overflow-hidden border-b border-[var(--line)] py-7 transition-colors duration-300"
              >
                <div
                  className="surface-spotlight pointer-events-none absolute inset-0"
                  aria-hidden="true"
                />
                <div className="relative z-10 grid grid-cols-1 items-baseline gap-3 md:grid-cols-12">
                  <span className="inline-flex items-center gap-2.5 font-display text-lg text-[var(--accent)] md:col-span-2">
                    <BladeStar className="h-3 w-3 opacity-80" />
                    {chapter.roman}
                  </span>
                  <h3 className="font-name text-2xl uppercase tracking-[0.04em] text-[var(--ink)] transition-transform duration-300 group-hover:translate-x-2 md:col-span-4">
                    {chapter.title}
                  </h3>
                  <p className="text-[14.5px] leading-relaxed text-[var(--ink-muted)] md:col-span-4">
                    {chapter.detail}
                  </p>
                  <div className="flex items-center justify-between gap-3 md:col-span-2 md:justify-end">
                    <span className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[var(--accent)]/85">
                      {chapter.count}
                    </span>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-[var(--ink-faint)] transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--accent)]" />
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
        className={`armor-pill fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--ink)] shadow-2xl transition-all duration-300 hover:-translate-y-0.5 hover:border-[var(--accent)] hover:text-[var(--accent)] ${
          showFloatingHarvish
            ? "pointer-events-auto translate-y-0 opacity-100"
            : "pointer-events-none translate-y-3 opacity-0"
        }`}
      >
        <BladeStar className="h-3.5 w-3.5 text-[var(--accent)]" />
        <span>Harvish</span>
      </a>

      <footer className="relative z-30 border-t border-[var(--line)] bg-[var(--bg)] py-9">
        <div className="wrap flex flex-col items-start justify-between gap-4 text-[11px] uppercase tracking-[0.2em] text-[var(--ink-faint)] sm:flex-row sm:items-center">
          <span className="inline-flex items-center gap-2.5">
            <StealthCrest className="h-3.5 w-6 text-[var(--accent)]/80" />
            <span>© 2026 Harshvardhan Aman</span>
          </span>
          <div className="flex flex-wrap items-center gap-6">
            <Link
              href="/upload"
              className="uppercase tracking-[0.2em] transition-colors hover:text-[var(--accent)]"
            >
              Media Studio
            </Link>
            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent(REPLAY_INTRO_EVENT))}
              className="inline-flex cursor-pointer items-center gap-2 uppercase tracking-[0.2em] transition-colors hover:text-[var(--accent)]"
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
