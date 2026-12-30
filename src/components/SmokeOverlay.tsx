"use client";

import { useEffect, useRef } from "react";
import { MOOD_CHANGE_EVENT, type MoodChangeDetail } from "@/lib/moods";

interface SmokePuff {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  targetRadius: number;
  rotation: number;
  rotSpeed: number;
  delay: number;
  age: number;
  life: number;
  maxAlpha: number;
  spriteIndex: number;
}

/**
 * Full-screen volumetric smoke wave sweeping outward from the hanging lamp cord
 * when switching between Gotham Obsidian, Imperial Navy, and Emerald Noir.
 * Zero CPU cost while idle.
 */
export function SmokeOverlay() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let rafId = 0;
    let running = false;
    let puffs: SmokePuff[] = [];
    let sprites: HTMLCanvasElement[] = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.ceil(window.innerWidth * dpr);
      canvas.height = Math.ceil(window.innerHeight * dpr);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const buildSprites = (rgbPalette: readonly [string, string, string]) => {
      sprites = rgbPalette.map((rgb) => {
        const off = document.createElement("canvas");
        off.width = 256;
        off.height = 256;
        const octx = off.getContext("2d");
        if (!octx) return off;

        const lobes = [
          { x: 128, y: 128, r: 108, a: 0.62 },
          { x: 92, y: 112, r: 80, a: 0.46 },
          { x: 162, y: 116, r: 82, a: 0.44 },
          { x: 118, y: 158, r: 74, a: 0.42 },
          { x: 152, y: 148, r: 70, a: 0.36 },
        ];

        for (const lobe of lobes) {
          const grad = octx.createRadialGradient(lobe.x, lobe.y, 4, lobe.x, lobe.y, lobe.r);
          grad.addColorStop(0, `rgba(${rgb}, ${lobe.a})`);
          grad.addColorStop(0.45, `rgba(${rgb}, ${(lobe.a * 0.54).toFixed(3)})`);
          grad.addColorStop(1, `rgba(${rgb}, 0)`);
          octx.fillStyle = grad;
          octx.beginPath();
          octx.arc(lobe.x, lobe.y, lobe.r, 0, Math.PI * 2);
          octx.fill();
        }
        return off;
      });
    };

    const tick = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      let aliveCount = 0;
      for (let i = 0; i < puffs.length; i++) {
        const p = puffs[i];
        p.age += 1 / 60;
        if (p.age < p.delay) {
          aliveCount += 1;
          continue;
        }

        const localT = (p.age - p.delay) / p.life;
        if (localT >= 1) continue;
        aliveCount += 1;

        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.985;
        p.vy *= 0.985;
        p.rotation += p.rotSpeed;

        const expand = 1 - Math.pow(1 - Math.min(1, localT * 1.25), 2.4);
        const radius = p.radius + (p.targetRadius - p.radius) * expand;
        const fadeIn = Math.min(1, localT / 0.18);
        const fadeOut = Math.pow(1 - Math.max(0, (localT - 0.25) / 0.75), 1.65);
        const alpha = fadeIn * fadeOut * p.maxAlpha;

        const sprite = sprites[p.spriteIndex];
        if (!sprite || alpha <= 0.004) continue;

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.drawImage(sprite, -radius, -radius, radius * 2, radius * 2);
        ctx.restore();
      }

      if (aliveCount > 0) {
        rafId = requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, w, h);
        running = false;
      }
    };

    const onMoodChange = (event: Event) => {
      const detail = (event as CustomEvent<MoodChangeDetail>).detail;
      if (!detail) return;

      if (prefersReduced) {
        document.documentElement.setAttribute("data-mood", detail.nextMood.id);
        return;
      }

      window.setTimeout(() => {
        document.documentElement.setAttribute("data-mood", detail.nextMood.id);
      }, 150);

      buildSprites(detail.nextMood.smokePalette);

      const w = window.innerWidth;
      const h = window.innerHeight;
      const ox = detail.originX || w - 50;
      const oy = detail.originY || 120;
      const maxDim = Math.max(w, h);
      const nextPuffs: SmokePuff[] = [];

      for (let i = 0; i < 32; i++) {
        const angle = Math.PI * 0.56 + Math.random() * Math.PI * 0.68;
        const speed = 3.4 + Math.random() * 8.6;
        nextPuffs.push({
          x: ox + (Math.random() - 0.2) * w * 0.08,
          y: oy + (Math.random() - 0.3) * h * 0.06,
          vx: Math.cos(angle) * speed * (w / 1000 + 0.55),
          vy: Math.sin(angle) * speed * 0.62,
          radius: maxDim * (0.1 + Math.random() * 0.06),
          targetRadius: maxDim * (0.4 + Math.random() * 0.28),
          rotation: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 0.008,
          delay: Math.random() * 0.12,
          age: 0,
          life: 1.15 + Math.random() * 0.45,
          maxAlpha: 0.5 + Math.random() * 0.24,
          spriteIndex: i % 3,
        });
      }

      for (let i = 0; i < 20; i++) {
        nextPuffs.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: -1.1 - Math.random() * 1.8,
          vy: -0.35 + (Math.random() - 0.5) * 0.85,
          radius: maxDim * (0.22 + Math.random() * 0.12),
          targetRadius: maxDim * (0.5 + Math.random() * 0.24),
          rotation: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 0.005,
          delay: 0.04 + Math.random() * 0.18,
          age: 0,
          life: 1.25 + Math.random() * 0.5,
          maxAlpha: 0.32 + Math.random() * 0.2,
          spriteIndex: (i + 1) % 3,
        });
      }

      puffs = nextPuffs;
      if (!running) {
        running = true;
        rafId = requestAnimationFrame(tick);
      }
    };

    window.addEventListener(MOOD_CHANGE_EVENT, onMoodChange);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener(MOOD_CHANGE_EVENT, onMoodChange);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[55]"
    />
  );
}
