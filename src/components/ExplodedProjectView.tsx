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
  const [pinned, setPinned] = useState(defaultExploded);
  const articleRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const stateRef = useRef({
    pinned: defaultExploded,
    hovered: false,
    cursorX: 0, // -1 .. 1
    cursorY: 0, // -1 .. 1
    curExplode: defaultExploded ? 1 : 0,
    curRx: 0,
    curRy: 0,
    curPx: 0,
    curPy: 0,
  });

  useEffect(() => {
    stateRef.current.pinned = pinned;
  }, [pinned]);

  // Continuous lightweight rAF loop blending scroll proximity + cursor tracking into smooth CSS vars.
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

      // Subtle scroll-linked separation peaking smoothly when the card passes viewport center.
      const cardCenter = rect.top + rect.height * 0.5;
      const distNorm = Math.abs(cardCenter - vh * 0.5) / (vh * 0.52);
      const scrollFactor = Math.max(0, 1 - distNorm) * 0.72;

      const targetExplode = s.pinned ? 1 : s.hovered ? 1 : scrollFactor;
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
  }, [pinned]);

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
      </div>

      {/* Cursor & Scroll-Driven Exploded Stage (Layered <-> Unlayered) */}
      <div ref={stageRef} className="explode-stage my-8">
        {/* Base Layer: Foundation */}
        <div className="explode-plane explode-base plate-muted flex flex-col justify-center rounded-lg p-6">
          <p className="t-label text-(--accent)">{project.layers[0].stage}</p>
          <h4 className="t-heading mt-2 line-clamp-1 text-(--ink)">{project.layers[0].title}</h4>
          <p className="t-body mt-2 line-clamp-2 text-(--ink-muted)">{project.layers[0].detail}</p>
        </div>

        {/* Middle Layer: Core Experience */}
        <div className="explode-plane explode-mid plate-elevated flex flex-col justify-center rounded-lg p-6">
          <p className="t-label text-(--accent)">{project.layers[1].stage}</p>
          <h4 className="t-heading mt-2 line-clamp-1 text-(--ink)">{project.layers[1].title}</h4>
          <p className="t-body mt-2 line-clamp-2 text-(--ink-muted)">{project.layers[1].detail}</p>
        </div>

        {/* Top Focal Layer: Real Visual Frame */}
        <div className="explode-plane explode-top plate-elevated overflow-hidden rounded-lg p-2">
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

      {/* Footer Description + Action */}
      <div className="flex flex-col justify-between gap-6 border-t border-(--line) pt-6 md:flex-row md:items-end">
        <div className="max-w-xl space-y-2">
          <p className="t-label text-(--accent)">{project.focus}</p>
          <p className="t-body text-(--ink-muted)">{project.summary}</p>
        </div>

        {project.external ? (
          <a
            href={project.href}
            target="_blank"
            rel="noreferrer"
            className="editorial-cta t-label shrink-0"
          >
            <span>{project.cta}</span>
            <ArrowUpRight className="h-4 w-4" />
          </a>
        ) : (
          <Link href={project.href} className="editorial-cta t-label shrink-0">
            <span>{project.cta}</span>
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        )}
      </div>
    </article>
  );
}
