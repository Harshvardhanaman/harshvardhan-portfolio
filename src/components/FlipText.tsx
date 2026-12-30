"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface FlipTextProps {
  text: string;
  as?: "h1" | "h2" | "h3" | "p" | "span";
  mode?: "drop" | "flip" | "slide";
  trigger?: "load" | "scroll";
  delay?: number;
  stagger?: number;
  className?: string;
}

/**
 * Modern GPU-only character reveal (masked precision slide / slot-flip).
 * Deferred two animation frames so Next.js 16 React hydration completes without warnings.
 */
export function FlipText({
  text,
  as = "h2",
  mode = "slide",
  trigger = "scroll",
  delay = 0,
  stagger = 0.028,
  className = "",
}: FlipTextProps) {
  const ref = useRef<HTMLElement | null>(null);
  const words = text.split(" ");

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    let ctx: gsap.Context | null = null;
    let raf2 = 0;

    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        ctx = gsap.context(() => {
          const chars = el.querySelectorAll<HTMLElement>(".flip-char");
          if (!chars.length) return;

          const fromVars: gsap.TweenVars =
            mode === "flip"
              ? {
                  opacity: 0,
                  yPercent: 105,
                  rotateX: -72,
                  transformPerspective: 900,
                  transformOrigin: "50% 0%",
                }
              : mode === "drop"
                ? {
                    opacity: 0,
                    yPercent: -115,
                  }
                : {
                    opacity: 0,
                    yPercent: 112,
                  };

          const toVars: gsap.TweenVars = {
            opacity: 1,
            yPercent: 0,
            rotateX: 0,
            duration: 0.56,
            stagger,
            delay,
            ease: "expo.out",
            clearProps: "transform,opacity",
          };

          if (trigger === "scroll") {
            toVars.scrollTrigger = {
              trigger: el,
              start: "top 90%",
              once: true,
            };
          }

          gsap.fromTo(chars, fromVars, toVars);
        }, el);
      });
    });

    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
      ctx?.revert();
    };
  }, [delay, mode, stagger, text, trigger]);

  const Tag = as;

  return (
    <Tag
      ref={ref as React.RefObject<never>}
      aria-label={text}
      className={`overflow-y-clip overflow-x-visible ${className}`}
    >
      {words.map((word, wIdx) => (
        <span
          key={`${word}-${wIdx}`}
          aria-hidden="true"
          className="inline-block whitespace-nowrap"
        >
          {Array.from(word).map((ch, cIdx) => (
            <span
              key={`${ch}-${wIdx}-${cIdx}`}
              className="flip-char inline-block will-change-transform"
            >
              {ch}
            </span>
          ))}
          {wIdx < words.length - 1 ? <span className="inline-block">&nbsp;</span> : null}
        </span>
      ))}
    </Tag>
  );
}
