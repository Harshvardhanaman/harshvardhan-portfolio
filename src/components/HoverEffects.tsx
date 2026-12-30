"use client";

import { useEffect, useRef } from "react";
import { soundEngine } from "@/lib/soundEngine";

/**
 * Keeps the user's native OS cursor 100% untouched (no circle, no bubbles, no labels).
 * Provides:
 * 1. A soft ambient gallery spotlight moving gently behind the page on desktop.
 * 2. Tactile sound feedback on clicks and hovers once Sound is enabled.
 */
export function HoverEffects() {
  const glowRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as HTMLElement | null;
      const interactive = target?.closest<HTMLElement>("a, button");
      if (!interactive || interactive.dataset.silentTap === "true") return;
      soundEngine.playTap();
    };

    const onPointerOver = (event: PointerEvent) => {
      if (!finePointer) return;
      const target = event.target as HTMLElement | null;
      const hoverable = target?.closest<HTMLElement>("a, button, [data-hover-sound]");
      if (hoverable) soundEngine.playHover();
    };

    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerover", onPointerOver, { passive: true });

    let rafId = 0;
    let targetX = window.innerWidth * 0.5;
    let targetY = window.innerHeight * 0.35;
    let curX = targetX;
    let curY = targetY;

    const onMove = (event: MouseEvent) => {
      targetX = event.clientX;
      targetY = event.clientY;
    };

    if (finePointer && !reduced && glowRef.current) {
      window.addEventListener("mousemove", onMove, { passive: true });
      const tick = () => {
        curX += (targetX - curX) * 0.08;
        curY += (targetY - curY) * 0.08;
        if (glowRef.current) {
          glowRef.current.style.transform = `translate3d(${(curX - 320).toFixed(1)}px, ${(curY - 320).toFixed(1)}px, 0)`;
        }
        rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
    }

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerover", onPointerOver);
      window.removeEventListener("mousemove", onMove);
    };
  }, []);

  return (
    <div
      ref={glowRef}
      aria-hidden="true"
      className="ambient-pointer-light pointer-events-none fixed left-0 top-0 z-[1] hidden h-[640px] w-[640px] rounded-full lg:block"
    />
  );
}
