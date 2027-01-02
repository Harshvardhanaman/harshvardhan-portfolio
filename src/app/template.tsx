"use client";

import { Suspense, type ReactNode, type RefObject, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { soundEngine } from "@/lib/soundEngine";

gsap.registerPlugin(ScrollTrigger);

const ROUTE_TITLES: Record<string, string> = {
  "/": "HARSHVARDHAN AMAN",
  "/projects": "SELECTED WORK",
  "/campus": "CAMPUS LIFE",
  "/travel": "TRAVEL",
  "/journey": "JOURNEY",
  "/blog": "JOURNAL",
};

function resolveShutterTitle(pathname: string): string {
  if (ROUTE_TITLES[pathname]) return ROUTE_TITLES[pathname];
  if (pathname.startsWith("/projects/")) return "PROJECT";
  if (pathname.startsWith("/blog/")) return "ESSAY";
  return "OPENING";
}

let appBooted = false;

interface RouteMotionWatcherProps {
  containerRef: RefObject<HTMLDivElement | null>;
  railFillRef: RefObject<HTMLDivElement | null>;
}

function RouteMotionWatcher({ containerRef, railFillRef }: RouteMotionWatcherProps) {
  const pathname = usePathname();
  const shutterRef = useRef<HTMLDivElement | null>(null);
  const [shutterTitle, setShutterTitle] = useState("");
  const [showShutter, setShowShutter] = useState(false);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const container = containerRef.current;
    if (!container || prefersReduced) return;

    let ctx: gsap.Context | null = null;
    let raf2 = 0;

    const raf1 = requestAnimationFrame(() => {
      const isInitialLoad = !appBooted;
      appBooted = true;

      const shouldPlayShutter = !isInitialLoad;
      if (shouldPlayShutter) {
        soundEngine.playReelTick();
        setShutterTitle(resolveShutterTitle(pathname));
        setShowShutter(true);
      }

      raf2 = requestAnimationFrame(() => {
        ctx = gsap.context(() => {
          const railEl = railFillRef.current;
          if (railEl) {
            gsap.fromTo(
              railEl,
              { scaleY: 0 },
              {
                scaleY: 1,
                ease: "none",
                scrollTrigger: {
                  trigger: container,
                  start: "top top",
                  end: "bottom bottom",
                  scrub: 0.35,
                },
              }
            );
          }

          gsap.utils.toArray<HTMLElement>("[data-cam='mid']").forEach((el) => {
            gsap.fromTo(
              el,
              { y: 28, opacity: 0.35 },
              {
                y: 0,
                opacity: 1,
                duration: 0.72,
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

          if (pathname !== "/") {
            gsap.from(".subpage-main", {
              y: 20,
              opacity: 0,
              duration: 0.62,
              delay: shouldPlayShutter ? 0.24 : 0.04,
              ease: "expo.out",
              clearProps: "transform,opacity",
            });
          }
        }, container);

        ScrollTrigger.refresh();
      });
    });

    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
      ctx?.revert();
    };
  }, [containerRef, pathname, railFillRef]);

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
        duration: 0.3,
        stagger: 0.018,
        ease: "expo.out",
      });

      tl.to(el, { opacity: 0, duration: 0.34, ease: "power2.out" }, "+=0.14");
    }, el);

    return () => ctx.revert();
  }, [showShutter, shutterTitle]);

  if (!showShutter) return null;

  return (
    <div
      ref={shutterRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-80 flex flex-col items-center justify-center bg-(--bg)"
    >
      <div className="overflow-hidden py-2">
        <div className="t-display flex flex-nowrap items-center justify-center whitespace-nowrap px-4 text-center text-(--ink)">
          {Array.from(shutterTitle).map((ch, idx) => (
            <span key={`${ch}-${idx}`} className="shutter-char inline-block will-change-transform">
              {ch === " " ? "\u00A0" : ch}
            </span>
          ))}
        </div>
      </div>
      <div className="mt-4 h-px w-32 bg-linear-to-r from-transparent via-(--accent) to-transparent" />
    </div>
  );
}

export default function Template({ children }: { children: ReactNode }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const railFillRef = useRef<HTMLDivElement | null>(null);

  return (
    <div ref={containerRef} className="relative z-1 min-h-screen">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed left-2 top-1/2 z-40 hidden h-24 w-px -translate-y-1/2 bg-(--line) sm:left-4 md:block"
      >
        <div
          ref={railFillRef}
          className="h-full w-full origin-top bg-(--accent)"
          style={{ transform: "scaleY(0)" }}
        />
      </div>

      <Suspense fallback={null}>
        <RouteMotionWatcher containerRef={containerRef} railFillRef={railFillRef} />
      </Suspense>

      {children}
    </div>
  );
}
