"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { BladeStar } from "@/components/BatEmblems";
import { soundEngine } from "@/lib/soundEngine";

gsap.registerPlugin(ScrollTrigger);

const ROUTE_TITLES: Record<string, string> = {
  "/": "HARSHVARDHAN AMAN",
  "/projects": "PROJECTS",
  "/campus": "CAMPUS LIFE",
  "/travel": "TRAVEL",
  "/journey": "JOURNEY",
  "/blog": "JOURNAL",
  "/upload": "MEDIA VAULT",
};

function resolveShutterTitle(pathname: string): string {
  if (ROUTE_TITLES[pathname]) return ROUTE_TITLES[pathname];
  if (pathname.startsWith("/blog/")) return "DISPATCH";
  return "OPENING";
}

let appBooted = false;

export default function Template({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const shutterRef = useRef<HTMLDivElement | null>(null);
  const [shutterTitle, setShutterTitle] = useState("");
  const [showShutter, setShowShutter] = useState(false);

  useEffect(() => {
    const isInitialLoad = !appBooted;
    appBooted = true;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const container = containerRef.current;
    if (!container || prefersReduced) return;

    const shouldPlayShutter = !isInitialLoad;
    let ctx: gsap.Context | null = null;
    let raf2 = 0;

    const raf1 = requestAnimationFrame(() => {
      if (shouldPlayShutter) {
        soundEngine.playReelTick();
        setShutterTitle(resolveShutterTitle(pathname));
        setShowShutter(true);
      }

      raf2 = requestAnimationFrame(() => {
        ctx = gsap.context(() => {
          if (pathname !== "/") {
            gsap.from(".subpage-main", {
              y: 22,
              opacity: 0,
              duration: 0.62,
              delay: shouldPlayShutter ? 0.28 : 0.04,
              ease: "expo.out",
              clearProps: "transform,opacity",
            });
          }

          gsap.utils.toArray<HTMLElement>("[data-cine='plate']").forEach((el, idx) => {
            gsap.fromTo(
              el,
              { y: 28, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                duration: 0.65,
                delay: (idx % 3) * 0.05,
                ease: "expo.out",
                clearProps: "transform,opacity",
                scrollTrigger: {
                  trigger: el,
                  start: "top 92%",
                  once: true,
                },
              }
            );
          });

          gsap.utils.toArray<HTMLElement>("[data-cine='row']").forEach((el, idx) => {
            gsap.fromTo(
              el,
              { x: -18, opacity: 0 },
              {
                x: 0,
                opacity: 1,
                duration: 0.55,
                delay: idx * 0.035,
                ease: "expo.out",
                clearProps: "transform,opacity",
                scrollTrigger: {
                  trigger: el,
                  start: "top 92%",
                  once: true,
                },
              }
            );
          });
        }, container);

        ScrollTrigger.refresh();
      });
    });

    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
      ctx?.revert();
    };
  }, [pathname]);

  useEffect(() => {
    if (!showShutter || !shutterRef.current) return;
    const el = shutterRef.current;

    const ctx = gsap.context(() => {
      const chars = el.querySelectorAll<HTMLElement>(".shutter-char");
      gsap.set(el, { opacity: 1 });
      gsap.set(chars, { yPercent: 105, opacity: 0 });

      const tl = gsap.timeline({ onComplete: () => setShowShutter(false) });

      tl.to(chars, {
        yPercent: 0,
        opacity: 1,
        duration: 0.32,
        stagger: 0.02,
        ease: "expo.out",
      });

      tl.to(
        el,
        {
          opacity: 0,
          duration: 0.36,
          ease: "power2.out",
        },
        "+=0.14"
      );
    }, el);

    return () => ctx.revert();
  }, [showShutter, shutterTitle]);

  return (
    <div ref={containerRef} className="relative">
      {showShutter && (
        <div
          ref={shutterRef}
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-80 flex flex-col items-center justify-center bg-black"
        >
          <div className="overflow-hidden py-1">
            <div className="font-name flex flex-nowrap items-center justify-center whitespace-nowrap px-4 text-center text-[clamp(2.35rem,7.2vw,5.6rem)] uppercase tracking-[0.12em] text-white">
              {Array.from(shutterTitle).map((ch, idx) => (
                <span key={`${ch}-${idx}`} className="shutter-char inline-block will-change-transform">
                  {ch === " " ? "\u00A0" : ch}
                </span>
              ))}
            </div>
          </div>
          <div className="mt-4 flex w-36 items-center gap-3 text-(--accent) opacity-90">
            <span className="h-[1.5px] flex-1 bg-linear-to-r from-transparent to-(--accent)" />
            <BladeStar className="h-3 w-3" />
            <span className="h-[1.5px] flex-1 bg-linear-to-l from-transparent to-(--accent)" />
          </div>
        </div>
      )}
      {children}
    </div>
  );
}
