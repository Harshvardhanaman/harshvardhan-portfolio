"use client";

import { useEffect, useRef } from "react";

type MoodKey = "gotham" | "plum" | "forest";

interface Star {
  x: number;
  y: number;
  radius: number;
  baseAlpha: number;
  twinkleSpeed: number;
  twinklePhase: number;
  depth: number;
  tint: "white" | "gold" | "silver";
  sparkle: boolean;
}

interface CloudBand {
  x: number;
  yFrac: number;
  width: number;
  height: number;
  speed: number;
  alpha: number;
}

interface DustParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
}

function readMood(): MoodKey {
  const attr = document.documentElement.getAttribute("data-mood");
  if (attr === "plum" || attr === "forest") return attr;
  return "gotham";
}

export function GothamSky() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let rafId = 0;
    let w = window.innerWidth;
    let h = window.innerHeight;
    let mood: MoodKey = readMood();
    let stars: Star[] = [];
    let clouds: CloudBand[] = [];
    let dust: DustParticle[] = [];
    let cloudSprite: HTMLCanvasElement | null = null;
    let lastScrollY = window.scrollY;
    let smoothScrollY = lastScrollY;

    /** Pre-bake a flat horizontal dusky-gray cloud stratum (~5:1 ratio, zero round bubbles). */
    const buildCloudSprite = (rgb: string) => {
      const off = document.createElement("canvas");
      off.width = 520;
      off.height = 120;
      const octx = off.getContext("2d");
      if (!octx) return off;

      const wisps = [
        { x: 260, y: 60, rx: 240, ry: 40, a: 0.48 },
        { x: 150, y: 66, rx: 145, ry: 32, a: 0.34 },
        { x: 375, y: 58, rx: 140, ry: 30, a: 0.32 },
        { x: 230, y: 46, rx: 120, ry: 22, a: 0.28 },
      ];

      for (const wisp of wisps) {
        octx.save();
        octx.translate(wisp.x, wisp.y);
        octx.scale(1, wisp.ry / wisp.rx);
        const grad = octx.createRadialGradient(0, 0, 8, 0, 0, wisp.rx);
        grad.addColorStop(0, `rgba(${rgb}, ${wisp.a})`);
        grad.addColorStop(0.5, `rgba(${rgb}, ${(wisp.a * 0.45).toFixed(3)})`);
        grad.addColorStop(1, `rgba(${rgb}, 0)`);
        octx.fillStyle = grad;
        octx.beginPath();
        octx.arc(0, 0, wisp.rx, 0, Math.PI * 2);
        octx.fill();
        octx.restore();
      }
      return off;
    };

    const seedScene = () => {
      const areaScale = Math.min(1.25, Math.max(0.55, (w * h) / (1440 * 900)));
      const starCount = Math.round(115 * areaScale);
      stars = Array.from({ length: starCount }, (_, idx) => {
        const isBright = idx % 17 === 0;
        const tintRoll = idx % 11;
        return {
          x: Math.random() * w,
          y: Math.random() * h * 0.92,
          radius: isBright ? 1.25 + Math.random() * 0.45 : 0.45 + Math.random() * 0.85,
          baseAlpha: isBright ? 0.65 + Math.random() * 0.3 : 0.2 + Math.random() * 0.5,
          twinkleSpeed: 0.55 + Math.random() * 1.65,
          twinklePhase: Math.random() * Math.PI * 2,
          depth: 0.04 + Math.random() * 0.14,
          tint: tintRoll === 0 ? "gold" : tintRoll <= 3 ? "silver" : "white",
          sparkle: isBright,
        };
      });

      const cloudCount = w < 640 ? 5 : 8;
      clouds = Array.from({ length: cloudCount }, (_, idx) => ({
        x: Math.random() * (w + 600) - 300,
        yFrac: 0.04 + (idx / cloudCount) * 0.56 + (Math.random() - 0.5) * 0.05,
        width: (w < 640 ? 380 : 620) + Math.random() * 440,
        height: 92 + Math.random() * 78,
        speed: 0.12 + Math.random() * 0.24,
        alpha: 0.14 + Math.random() * 0.16,
      }));

      const dustCount = Math.round(44 * areaScale);
      dust = Array.from({ length: dustCount }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: 0.08 + Math.random() * 0.24,
        vy: -0.04 - Math.random() * 0.14,
        size: 0.7 + Math.random() * 1.1,
        alpha: 0.12 + Math.random() * 0.28,
        phase: Math.random() * Math.PI * 2,
      }));
    };

    const refreshPaletteSprite = () => {
      if (mood === "gotham") cloudSprite = buildCloudSprite("112, 122, 138");
      else if (mood === "plum") cloudSprite = buildCloudSprite("98, 66, 124");
      else cloudSprite = buildCloudSprite("38, 86, 66");
    };

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.ceil(w * dpr);
      canvas.height = Math.ceil(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seedScene();
    };

    const drawSparkleCross = (x: number, y: number, len: number, rgb: string, alpha: number) => {
      ctx.save();
      ctx.strokeStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.moveTo(x - len, y);
      ctx.lineTo(x + len, y);
      ctx.moveTo(x, y - len);
      ctx.lineTo(x, y + len);
      ctx.stroke();
      ctx.restore();
    };

    const renderFrame = (timeSec: number) => {
      ctx.clearRect(0, 0, w, h);

      lastScrollY = window.scrollY;
      smoothScrollY += (lastScrollY - smoothScrollY) * 0.12;

      const isGotham = mood === "gotham";
      const starVisibility = isGotham ? 1 : 0.28;
      const cloudVisibility = isGotham ? 1 : 0.26;
      const dustRgb = isGotham
        ? "170, 180, 196"
        : mood === "plum"
          ? "226, 185, 84"
          : "242, 232, 208";

      // 1. Crisp pinpoint twinkling starfield.
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const twinkle = 0.55 + 0.45 * Math.sin(timeSec * s.twinkleSpeed + s.twinklePhase);
        const alpha = s.baseAlpha * twinkle * starVisibility;
        if (alpha < 0.03) continue;

        const sy = ((s.y - smoothScrollY * s.depth) % h + h) % h;
        const rgb =
          s.tint === "gold"
            ? "236, 204, 118"
            : s.tint === "silver"
              ? "198, 210, 228"
              : "248, 246, 242";

        ctx.fillStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(s.x, sy, s.radius, 0, Math.PI * 2);
        ctx.fill();

        if (s.sparkle && isGotham && twinkle > 0.72) {
          drawSparkleCross(s.x, sy, 4 + twinkle * 3.5, rgb, alpha * 0.58);
        }
      }

      // 2. Stretched horizontal dusky-gray cloud bands drifting slowly across the sky.
      if (cloudSprite) {
        for (let i = 0; i < clouds.length; i++) {
          const c = clouds[i];
          if (!prefersReduced) {
            c.x += c.speed;
            if (c.x - c.width * 0.5 > w + 180) {
              c.x = -c.width * 0.5 - 140;
            }
          }
          const cy = c.yFrac * h - (smoothScrollY * 0.05) % 160;
          ctx.save();
          ctx.globalAlpha = c.alpha * cloudVisibility;
          ctx.drawImage(cloudSprite, c.x - c.width * 0.5, cy, c.width, c.height);
          ctx.restore();
        }
      }

      // 3. Subtle drifting fine particulate dust motes.
      for (let i = 0; i < dust.length; i++) {
        const d = dust[i];
        if (!prefersReduced) {
          d.x += d.vx;
          d.y += d.vy + Math.sin(timeSec * 0.8 + d.phase) * 0.08;
          if (d.x > w + 10) d.x = -10;
          if (d.y < -10) {
            d.y = h + 10;
            d.x = Math.random() * w;
          }
        }
        const pulse = 0.6 + 0.4 * Math.sin(timeSec * 1.1 + d.phase);
        const alpha = d.alpha * pulse * (isGotham ? 1 : 0.45);
        ctx.fillStyle = `rgba(${dustRgb}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.size, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    resize();
    refreshPaletteSprite();

    const observer = new MutationObserver(() => {
      const next = readMood();
      if (next !== mood) {
        mood = next;
        refreshPaletteSprite();
        if (prefersReduced) renderFrame(0);
      }
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-mood"],
    });

    window.addEventListener("resize", resize);

    if (prefersReduced) {
      renderFrame(0);
    } else {
      const start = performance.now();
      const loop = (now: number) => {
        renderFrame((now - start) * 0.001);
        rafId = requestAnimationFrame(loop);
      };
      rafId = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0"
    />
  );
}
