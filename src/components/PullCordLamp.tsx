"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  CINEMA_MOODS,
  type CinemaMoodId,
  MOOD_CHANGE_EVENT,
  MOOD_STORAGE_KEY,
  type MoodChangeDetail,
  getMoodById,
  getNextMood,
  isValidMood,
} from "@/lib/moods";
import { soundEngine } from "@/lib/soundEngine";

const BASE_LENGTH = 122;
const PULL_THRESHOLD = 28;
const MAX_PULL = 64;

/**
 * Hanging armored obsidian-and-gold pull-cord anchored on the top-right edge.
 * Pulling or clicking stretches the chain, plays a mechanical click + smoke whoosh,
 * and sweeps volumetric smoke across the viewport to switch between 3 Batman dark moods.
 */
export function PullCordLamp() {
  const [moodId, setMoodId] = useState<CinemaMoodId>("obsidian");
  const [flashKey, setFlashKey] = useState(0);

  const cordPathRef = useRef<SVGPathElement | null>(null);
  const knobGroupRef = useRef<SVGGElement | null>(null);
  const beadsRef = useRef<(SVGCircleElement | null)[]>([]);
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const draggingRef = useRef(false);
  const dragStartYRef = useRef(0);
  const didTriggerDuringDragRef = useRef(false);
  const currentMoodRef = useRef<CinemaMoodId>("obsidian");

  const physicsRef = useRef({
    angle: 0.015,
    angVel: 0,
    pullY: 0,
    pullVel: 0,
    targetPull: 0,
    pointerImpulse: 0,
  });

  useEffect(() => {
    const syncSaved = () => {
      try {
        const saved = localStorage.getItem(MOOD_STORAGE_KEY);
        const resolved: CinemaMoodId = isValidMood(saved) ? saved : "obsidian";
        currentMoodRef.current = resolved;
        setMoodId(resolved);
        document.documentElement.setAttribute("data-mood", resolved);
      } catch {
        document.documentElement.setAttribute("data-mood", "obsidian");
      }
    };
    const frame = requestAnimationFrame(syncSaved);
    return () => cancelAnimationFrame(frame);
  }, []);

  const cycleMood = useCallback(() => {
    const next = getNextMood(currentMoodRef.current);
    currentMoodRef.current = next.id;
    setMoodId(next.id);
    try {
      localStorage.setItem(MOOD_STORAGE_KEY, next.id);
    } catch {
      // Ignore storage errors in restricted browsing modes.
    }

    const rect = buttonRef.current?.getBoundingClientRect();
    const detail: MoodChangeDetail = {
      nextMood: next,
      originX: rect ? rect.left + rect.width * 0.5 : window.innerWidth - 46,
      originY: rect ? rect.top + BASE_LENGTH + 18 : 140,
    };
    window.dispatchEvent(new CustomEvent<MoodChangeDetail>(MOOD_CHANGE_EVENT, { detail }));

    soundEngine.playPullCordSwitch();
    setFlashKey((k) => k + 1);
  }, []);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let rafId = 0;
    let lastScrollY = window.scrollY;
    let time = 0;

    const onScroll = () => {
      const delta = window.scrollY - lastScrollY;
      lastScrollY = window.scrollY;
      physicsRef.current.angVel += Math.max(-0.04, Math.min(0.04, delta * 0.0005));
    };

    const onMouseMove = (event: MouseEvent) => {
      const dx = Math.abs(window.innerWidth - event.clientX);
      if (dx < 140 && event.clientY < 250) {
        physicsRef.current.pointerImpulse = Math.max(
          -0.014,
          Math.min(0.014, event.movementX * 0.0014)
        );
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("mousemove", onMouseMove, { passive: true });

    const tick = () => {
      time += 0.018;
      const p = physicsRef.current;

      if (!prefersReduced) {
        const draft = Math.sin(time * 0.82) * 0.00024 + p.pointerImpulse * 0.14;
        p.pointerImpulse *= 0.82;
        p.angVel += -p.angle * 0.045 + draft;
        p.angVel *= 0.935;
        p.angle = Math.max(-0.22, Math.min(0.22, p.angle + p.angVel));
      } else {
        p.angle = 0;
      }

      if (!draggingRef.current) {
        p.pullVel += (p.targetPull - p.pullY) * 0.22;
        p.pullVel *= 0.72;
        p.pullY += p.pullVel;
      }

      const len = BASE_LENGTH + p.pullY;
      const startX = 36;
      const startY = 0;
      const tipX = startX + Math.sin(p.angle) * len;
      const tipY = startY + Math.cos(p.angle) * len;
      const ctrlX = startX + Math.sin(p.angle * 0.55) * (len * 0.52);
      const ctrlY = startY + Math.cos(p.angle * 0.55) * (len * 0.52);

      if (cordPathRef.current) {
        cordPathRef.current.setAttribute(
          "d",
          `M ${startX} ${startY} Q ${ctrlX.toFixed(2)} ${ctrlY.toFixed(2)} ${tipX.toFixed(2)} ${tipY.toFixed(2)}`
        );
      }

      const beadCount = beadsRef.current.length;
      for (let i = 0; i < beadCount; i++) {
        const el = beadsRef.current[i];
        if (!el) continue;
        const t = (i + 1) / (beadCount + 1);
        const inv = 1 - t;
        const bx = inv * inv * startX + 2 * inv * t * ctrlX + t * t * tipX;
        const by = inv * inv * startY + 2 * inv * t * ctrlY + t * t * tipY;
        el.setAttribute("cx", bx.toFixed(2));
        el.setAttribute("cy", by.toFixed(2));
      }

      if (knobGroupRef.current) {
        const deg = -(p.angle * 180) / Math.PI;
        knobGroupRef.current.setAttribute(
          "transform",
          `translate(${tipX.toFixed(2)}, ${tipY.toFixed(2)}) rotate(${deg.toFixed(2)})`
        );
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("mousemove", onMouseMove);
    };
  }, []);

  const handlePointerDown = (event: React.PointerEvent<HTMLButtonElement>) => {
    draggingRef.current = true;
    didTriggerDuringDragRef.current = false;
    dragStartYRef.current = event.clientY;
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (!draggingRef.current) return;
    const rawDelta = Math.max(0, Math.min(MAX_PULL, event.clientY - dragStartYRef.current));
    physicsRef.current.pullY = rawDelta;
    if (rawDelta >= PULL_THRESHOLD && !didTriggerDuringDragRef.current) {
      didTriggerDuringDragRef.current = true;
      cycleMood();
    }
  };

  const handlePointerUp = () => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    if (!didTriggerDuringDragRef.current) {
      physicsRef.current.pullY = 34;
      physicsRef.current.pullVel = 5;
      physicsRef.current.angVel += (Math.random() > 0.5 ? 1 : -1) * 0.024;
      cycleMood();
    } else {
      physicsRef.current.pullVel = -8;
    }
    physicsRef.current.targetPull = 0;
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      physicsRef.current.pullY = 34;
      cycleMood();
    }
  };

  const activeMood = getMoodById(moodId);
  const nextMood = getNextMood(moodId);

  return (
    <>
      <div
        key={flashKey}
        aria-hidden="true"
        className="lamp-cone pointer-events-none fixed right-0 top-0 z-20 h-[440px] w-[440px]"
        style={{
          background: `radial-gradient(circle at 90% 0%, ${activeMood.glowColor} 0%, transparent 66%)`,
        }}
      />

      <div className="pointer-events-none fixed right-1 top-0 z-[60] flex flex-col items-center sm:right-4 md:right-7">
        {/* Beveled ceiling anchor */}
        <div
          aria-hidden="true"
          className="h-2.5 w-7 border-x border-b border-[var(--accent)]/45 bg-[var(--surface-elevated)]"
          style={{ clipPath: "polygon(0 0, 100% 0, 82% 100%, 18% 100%)" }}
        />

        <button
          ref={buttonRef}
          type="button"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onKeyDown={handleKeyDown}
          data-silent-tap="true"
          aria-label={`Pull cord to switch dark theme. Current: ${activeMood.label}. Next: ${nextMood.label}.`}
          className="pointer-events-auto relative -mt-0.5 h-[210px] w-[60px] cursor-grab touch-none select-none focus:outline-none active:cursor-grabbing sm:w-[72px]"
        >
          <svg viewBox="0 0 72 220" className="h-full w-full overflow-visible" aria-hidden="true">
            <path
              ref={cordPathRef}
              d={`M 36 0 Q 36 ${BASE_LENGTH / 2} 36 ${BASE_LENGTH}`}
              fill="none"
              stroke="var(--cord)"
              strokeWidth="1.9"
              strokeLinecap="round"
            />

            {Array.from({ length: 11 }).map((_, idx) => (
              <circle
                key={idx}
                ref={(el) => {
                  beadsRef.current[idx] = el;
                }}
                cx="36"
                cy={(idx + 1) * (BASE_LENGTH / 12)}
                r="1.9"
                fill="var(--cord-bead)"
                opacity="0.9"
              />
            ))}

            {/* Faceted hexagonal armor-plated pull weight */}
            <g ref={knobGroupRef} transform={`translate(36, ${BASE_LENGTH})`}>
              <rect x="-4" y="-1" width="8" height="4.5" fill="var(--cord-bead)" />
              <polygon
                points="-3.5,3.5 3.5,3.5 7.5,14 5.5,27 0,32 -5.5,27 -7.5,14"
                fill="var(--surface-elevated)"
                stroke="var(--accent)"
                strokeWidth="1.25"
              />
              {/* Tiny inset stealth blade diamond */}
              <polygon points="0,10 3.2,17 0,24 -3.2,17" fill="var(--accent)" opacity="0.88" />
            </g>
          </svg>
        </button>

        {/* Subtle 3-diamond indicator for active mood */}
        <div aria-hidden="true" className="pointer-events-none -mt-[46px] flex gap-1.5 opacity-70">
          {CINEMA_MOODS.map((m) => (
            <span
              key={m.id}
              className="h-1.5 w-1.5 rotate-45 transition-all duration-500"
              style={{
                backgroundColor: m.id === moodId ? "var(--accent)" : "var(--line-strong)",
                transform: m.id === moodId ? "rotate(45deg) scale(1.2)" : "rotate(45deg) scale(0.9)",
              }}
            />
          ))}
        </div>
      </div>
    </>
  );
}
