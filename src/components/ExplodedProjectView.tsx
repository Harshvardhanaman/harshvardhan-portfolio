"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, ChevronLeft, ChevronRight, RotateCw } from "lucide-react";
import { CinemaPhoto } from "@/components/CinemaPhoto";
import type { ProjectItem } from "@/lib/siteData";

interface ExplodedProjectViewProps {
  project: ProjectItem;
  defaultExploded?: boolean;
}

export function ExplodedProjectView({ project }: ExplodedProjectViewProps) {
  const layerCount = project.layers.length;
  const hasLayers = layerCount > 0;

  const [activeIdx, setActiveIdx] = useState(0);
  const [spinNonce, setSpinNonce] = useState(0);
  const runwayRef = useRef<HTMLDivElement | null>(null);
  const manualOverrideRef = useRef<number | null>(null);
  const manualScrollYRef = useRef<number>(0);

  useEffect(() => {
    if (!hasLayers || layerCount <= 1) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    let rafId = 0;

    const onScroll = () => {
      if (window.innerWidth < 1024) return;
      if (manualOverrideRef.current !== null) {
        if (Math.abs(window.scrollY - manualScrollYRef.current) > 48) {
          manualOverrideRef.current = null;
        } else {
          return;
        }
      }

      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const el = runwayRef.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const vh = window.innerHeight || 900;
        const scrollable = Math.max(1, el.offsetHeight - vh * 0.72);
        const passed = Math.max(0, Math.min(scrollable, vh * 0.14 - rect.top));
        const progress = passed / scrollable;
        const nextIdx = Math.min(layerCount - 1, Math.floor(progress * layerCount));
        setActiveIdx((prev) => (prev === nextIdx ? prev : nextIdx));
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [hasLayers, layerCount]);

  const jumpToLayer = (next: number) => {
    if (!hasLayers) return;
    const wrapped = (next + layerCount) % layerCount;
    manualOverrideRef.current = wrapped;
    manualScrollYRef.current = window.scrollY;
    setActiveIdx(wrapped);
    setSpinNonce((n) => n + 1);
  };

  const desktopRunwayVh = hasLayers && layerCount > 1 ? Math.min(380, 96 + layerCount * 28) : 0;

  return (
    <div
      ref={runwayRef}
      className="relative"
      style={
        desktopRunwayVh > 0
          ? ({ minHeight: `${desktopRunwayVh}svh` } as React.CSSProperties)
          : undefined
      }
    >
      <article
        className={`plate rounded-xl p-6 sm:p-8 ${
          desktopRunwayVh > 0 ? "lg:sticky lg:top-24" : ""
        }`}
        data-cam="mid"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-(--line) pb-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-4">
              <span className="t-label text-(--accent)">{project.numeral}</span>
              <span className="t-label text-(--ink-muted)">{project.role}</span>
              <span className="plate-muted t-label rounded px-4 py-1 text-(--ink)">
                {project.status}
              </span>
            </div>
            <h3 className="t-heading text-(--ink)">{project.title}</h3>
          </div>

          {hasLayers && (
            <div className="flex items-center gap-2">
              <span className="t-label text-(--ink-muted)">
                {String(activeIdx + 1).padStart(2, "0")} / {String(layerCount).padStart(2, "0")}
              </span>
              {layerCount > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => jumpToLayer(activeIdx - 1)}
                    aria-label="Previous layer"
                    className="btn-outline inline-flex h-10 w-10 cursor-pointer items-center justify-center p-0"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => jumpToLayer(activeIdx + 1)}
                    aria-label="Next layer"
                    className="btn-outline inline-flex h-10 w-10 cursor-pointer items-center justify-center p-0"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </>
              )}
            </div>
          )}
        </div>

        <div
          className={`my-8 grid grid-cols-1 items-center gap-8 ${
            hasLayers ? "lg:grid-cols-12" : ""
          }`}
        >
          <div
            className={`spin-perspective spin-hover-target ${
              hasLayers ? "lg:col-span-6" : "mx-auto w-full max-w-3xl"
            }`}
          >
            <div
              key={`cover-${spinNonce > 0 ? Math.floor(spinNonce / 4) : 0}`}
              className="spin-card-inner"
            >
              <div className="spin-face-front plate-elevated overflow-hidden rounded-lg p-2">
                <div className="overflow-hidden rounded border border-(--line)">
                  <CinemaPhoto
                    src={project.image}
                    alt={project.title}
                    monogram={project.numeral}
                    className="aspect-video w-full"
                  />
                </div>
              </div>

              <div
                aria-hidden="true"
                className="spin-face-back plate-elevated flex flex-col items-center justify-center gap-2 rounded-lg border border-(--accent) p-8 text-center"
              >
                <span className="t-label text-(--accent)">{project.numeral}</span>
                <p className="t-heading text-(--ink)">{project.title}</p>
                <span className="t-label text-(--ink-muted)">{project.status}</span>
              </div>
            </div>
          </div>

          {hasLayers && (
            <div className="lg:col-span-6">
              <div className="spin-perspective relative hidden h-[288px] lg:block">
                {project.layers.map((layer, idx) => {
                  const delta = idx - activeIdx;
                  const abs = Math.abs(delta);
                  const isVisible = abs <= 3;
                  const isActive = delta === 0;

                  const translateY =
                    delta === 0 ? 0 : delta > 0 ? Math.min(3, delta) * 20 : Math.max(-2, delta) * 18;
                  const translateZ = -Math.min(3, abs) * 44;
                  const rotateX = delta === 0 ? 0 : delta > 0 ? -8 : 8;
                  const rotateY = delta === 0 ? 0 : delta > 0 ? 10 : -10;
                  const scale = Math.max(0.84, 1 - abs * 0.055);
                  const opacity = !isVisible ? 0 : isActive ? 1 : Math.max(0.24, 0.72 - abs * 0.18);

                  return (
                    <div
                      key={`${project.slug}-layer-${idx}`}
                      className={`layer-deck-slot absolute inset-x-0 top-1/2 -translate-y-1/2 ${
                        isActive
                          ? "spin-hover-target pointer-events-auto z-30"
                          : "pointer-events-none"
                      }`}
                      style={{
                        zIndex: 30 - abs * 5,
                        opacity,
                        transform: `translate3d(0, calc(-50% + ${translateY}px), ${translateZ}px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(${scale})`,
                      }}
                    >
                      <div className="spin-perspective">
                        <div className="spin-card-inner">
                          <div
                            className={`spin-face-front flex min-h-[208px] flex-col justify-between rounded-lg p-6 ${
                              isActive
                                ? "plate-elevated border-(--line-strong)"
                                : "plate-muted"
                            }`}
                          >
                            <div className="flex items-center justify-between gap-4">
                              <span className="t-label text-(--accent)">{layer.stage}</span>
                              <span className="t-label inline-flex items-center gap-2 text-(--ink-muted)">
                                <RotateCw className="h-3 w-3 text-(--accent)" />
                                {String(idx + 1).padStart(2, "0")}
                              </span>
                            </div>

                            <div className="my-4 space-y-2">
                              {layer.title && <h4 className="t-heading text-(--ink)">{layer.title}</h4>}
                              {layer.detail && <p className="t-body text-(--ink-muted)">{layer.detail}</p>}
                            </div>

                            <div className="h-px w-full bg-linear-to-r from-(--accent) via-(--line) to-transparent" />
                          </div>

                          <div
                            aria-hidden="true"
                            className="spin-face-back plate-elevated flex min-h-[208px] flex-col items-center justify-center gap-2 rounded-lg border border-(--accent) p-6 text-center"
                          >
                            <span className="t-label text-(--accent)">
                              {String(idx + 1).padStart(2, "0")} / {String(layerCount).padStart(2, "0")}
                            </span>
                            <p className="t-heading text-(--ink)">{layer.stage}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {layerCount > 1 && (
                <div className="mt-4 hidden flex-wrap items-center gap-2 lg:flex">
                  {project.layers.map((layer, idx) => (
                    <button
                      key={`${project.slug}-dot-${idx}`}
                      type="button"
                      onClick={() => jumpToLayer(idx)}
                      aria-label={`Show ${layer.stage}`}
                      className={`t-label cursor-pointer rounded px-2 py-1 transition-colors ${
                        idx === activeIdx
                          ? "bg-(--accent) text-(--accent-ink)"
                          : "plate-muted text-(--ink-muted) hover:border-(--accent) hover:text-(--ink)"
                      }`}
                    >
                      {String(idx + 1).padStart(2, "0")}
                    </button>
                  ))}
                </div>
              )}

              <div className="space-y-4 lg:hidden">
                {project.layers.map((layer, idx) => (
                  <div
                    key={`${project.slug}-mob-${idx}`}
                    data-cam="mid"
                    className="layer-mobile-card plate-muted rounded-lg p-6"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="t-label text-(--accent)">{layer.stage}</span>
                      <span className="t-label text-(--ink-muted)">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                    </div>
                    {layer.title && <h4 className="t-heading mt-2 text-(--ink)">{layer.title}</h4>}
                    {layer.detail && <p className="t-body mt-2 text-(--ink-muted)">{layer.detail}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-col justify-between gap-6 border-t border-(--line) pt-6 md:flex-row md:items-end">
          <div className="max-w-xl space-y-2">
            {project.focus && <p className="t-label text-(--accent)">{project.focus}</p>}
            <p className="t-body text-(--ink-muted)">{project.summary}</p>
          </div>

          {project.links.length > 0 && (
            <div className="flex flex-wrap items-center gap-6">
              {project.links.map((link) =>
                link.external ? (
                  <a
                    key={`${project.slug}-${link.label}`}
                    href={link.href}
                    target="_blank"
                    rel="noreferrer"
                    className="editorial-cta t-label shrink-0"
                  >
                    <span>{link.label}</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                ) : (
                  <Link
                    key={`${project.slug}-${link.label}`}
                    href={link.href}
                    className="editorial-cta t-label shrink-0"
                  >
                    <span>{link.label}</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                )
              )}
            </div>
          )}
        </div>
      </article>
    </div>
  );
}
