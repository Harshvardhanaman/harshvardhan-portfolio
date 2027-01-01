"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Layers, Minimize2 } from "lucide-react";
import { CinemaPhoto } from "@/components/CinemaPhoto";
import type { ProjectItem } from "@/lib/siteData";

interface ExplodedProjectViewProps {
  project: ProjectItem;
  defaultExploded?: boolean;
}

export function ExplodedProjectView({
  project,
  defaultExploded = false,
}: ExplodedProjectViewProps) {
  const hasLayers = project.layers.length > 0;
  const baseLayer = project.layers[0] ?? null;
  const midLayer = project.layers[1] ?? null;

  const [pinned, setPinned] = useState(defaultExploded && hasLayers);
  const articleRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const stateRef = useRef({
    pinned: defaultExploded && hasLayers,
    hovered: false,
    cursorX: 0,
    cursorY: 0,
    curExplode: defaultExploded && hasLayers ? 1 : 0,
    curRx: 0,
    curRy: 0,
    curPx: 0,
    curPy: 0,
  });

  useEffect(() => {
    stateRef.current.pinned = pinned;
  }, [pinned]);

  useEffect(() => {
    const stageEl = stageRef.current;
    const articleEl = articleRef.current;
    if (!stageEl || !articleEl) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      stageEl.style.setProperty("--explode", pinned ? "1" : "0");
      return;
    }

    let rafId = 0;

    const tick = () => {
      const s = stateRef.current;
      const rect = articleEl.getBoundingClientRect();
      const vh = window.innerHeight || 900;

      const cardCenter = rect.top + rect.height * 0.5;
      const distNorm = Math.abs(cardCenter - vh * 0.5) / (vh * 0.52);
      const scrollFactor = hasLayers ? Math.max(0, 1 - distNorm) * 0.72 : 0;

      const targetExplode = hasLayers ? (s.pinned ? 1 : s.hovered ? 1 : scrollFactor) : 0;
      const targetRx = s.hovered ? s.cursorX * 5.2 : 0;
      const targetRy = s.hovered ? -s.cursorY * 4.2 : 0;
      const targetPx = s.hovered ? s.cursorX : 0;
      const targetPy = s.hovered ? s.cursorY : 0;

      s.curExplode += (targetExplode - s.curExplode) * 0.085;
      s.curRx += (targetRx - s.curRx) * 0.09;
      s.curRy += (targetRy - s.curRy) * 0.09;
      s.curPx += (targetPx - s.curPx) * 0.09;
      s.curPy += (targetPy - s.curPy) * 0.09;

      stageEl.style.setProperty("--explode", s.curExplode.toFixed(4));
      stageEl.style.setProperty("--rx", s.curRx.toFixed(3));
      stageEl.style.setProperty("--ry", s.curRy.toFixed(3));
      stageEl.style.setProperty("--px", s.curPx.toFixed(3));
      stageEl.style.setProperty("--py", s.curPy.toFixed(3));

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [hasLayers, pinned]);

  const handlePointerMove = (event: React.PointerEvent<HTMLElement>) => {
    if (event.pointerType !== "mouse") return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    stateRef.current.hovered = true;
    stateRef.current.cursorX = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
    stateRef.current.cursorY = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
  };

  const handlePointerLeave = () => {
    stateRef.current.hovered = false;
    stateRef.current.cursorX = 0;
    stateRef.current.cursorY = 0;
  };

  return (
    <article
      ref={articleRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="plate rounded-xl p-6 sm:p-8"
      data-cam="mid"
    >
      {/* Header Row */}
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
          <button
            type="button"
            onClick={() => setPinned((prev) => !prev)}
            aria-pressed={pinned}
            className={`t-label cursor-pointer ${pinned ? "btn-outline-active" : "btn-outline"}`}
          >
            {pinned ? (
              <>
                <Minimize2 className="h-4 w-4" />
                <span>Keep Layered</span>
              </>
            ) : (
              <>
                <Layers className="h-4 w-4 text-(--accent)" />
                <span>Pin Unlayered</span>
              </>
            )}
          </button>
        )}
      </div>

      {/* Cursor & Scroll-Driven Stage */}
      <div
        ref={stageRef}
        className={`explode-stage my-8 ${hasLayers ? "" : "explode-stage-solo"}`}
      >
        {baseLayer && (
          <div className="explode-plane explode-base plate-muted flex flex-col justify-center rounded-lg p-6">
            <p className="t-label text-(--accent)">{baseLayer.stage}</p>
            <h4 className="t-heading mt-2 line-clamp-1 text-(--ink)">{baseLayer.title}</h4>
            <p className="t-body mt-2 line-clamp-2 text-(--ink-muted)">{baseLayer.detail}</p>
          </div>
        )}

        {midLayer && (
          <div className="explode-plane explode-mid plate-elevated flex flex-col justify-center rounded-lg p-6">
            <p className="t-label text-(--accent)">{midLayer.stage}</p>
            <h4 className="t-heading mt-2 line-clamp-1 text-(--ink)">{midLayer.title}</h4>
            <p className="t-body mt-2 line-clamp-2 text-(--ink-muted)">{midLayer.detail}</p>
          </div>
        )}

        <div
          className={`explode-plane explode-top plate-elevated overflow-hidden rounded-lg p-2 ${
            hasLayers ? "" : "explode-top-solo"
          }`}
        >
          <div className="overflow-hidden rounded border border-(--line)">
            <CinemaPhoto
              src={project.image}
              alt={project.title}
              monogram={project.numeral}
              className="aspect-video w-full"
            />
          </div>
        </div>
      </div>

      {/* Footer: Renders ONLY links that actually exist */}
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
  );
}
