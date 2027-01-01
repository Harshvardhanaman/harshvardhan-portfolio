"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { CinemaPhoto } from "@/components/CinemaPhoto";

const NAME_CHARS = Array.from("Harshvardhan Aman");
const PORTFOLIO_CHARS = Array.from("Portfolio");

let introPlayedThisLoad = false;

export const REPLAY_INTRO_EVENT = "hv:replay-intro";

interface CinemaIntroProps {
  portraitSrc?: string;
  onComplete?: () => void;
}

export function CinemaIntro({
  portraitSrc = "/images/harsh-portrait.png",
  onComplete,
}: CinemaIntroProps) {
  const [done, setDone] = useState(false);
  const [portraitReady, setPortraitReady] = useState(false);
  const [playNonce, setPlayNonce] = useState(0);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  const finishIntro = useCallback(() => {
    introPlayedThisLoad = true;
    document.body.style.overflow = "";
    setDone(true);
    onComplete?.();
  }, [onComplete]);

  useEffect(() => {
    const onReplay = () => {
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
      introPlayedThisLoad = false;
      setDone(false);
      setPlayNonce((n) => n + 1);
    };
    window.addEventListener(REPLAY_INTRO_EVENT, onReplay);
    return () => window.removeEventListener(REPLAY_INTRO_EVENT, onReplay);
  }, []);

  useEffect(() => {
    if (done) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (introPlayedThisLoad || prefersReduced) {
      const frame = requestAnimationFrame(finishIntro);
      return () => cancelAnimationFrame(frame);
    }

    const root = rootRef.current;
    if (!root) return;

    document.body.style.overflow = "hidden";
    let ctx: gsap.Context | null = null;

    const rafId = requestAnimationFrame(() => {
      ctx = gsap.context(() => {
        const nameChars = gsap.utils.toArray<HTMLElement>(".intro-name-char");
        const portChars = gsap.utils.toArray<HTMLElement>(".intro-port-char");

        gsap.set(nameChars, { yPercent: -115, opacity: 0 });
        gsap.set(portChars, {
          yPercent: 115,
          rotateX: -72,
          opacity: 0,
          transformPerspective: 900,
          transformOrigin: "50% 0%",
        });

        gsap.set(".intro-line", { scaleX: 0, opacity: 0 });
        gsap.set(".intro-portrait-stage", { opacity: 0, x: 24, scale: 1.05 });
        gsap.set(root, { opacity: 1 });

        const tl = gsap.timeline({ onComplete: finishIntro });
        tlRef.current = tl;

        tl.to(
          nameChars,
          { yPercent: 0, opacity: 1, duration: 0.56, stagger: 0.032, ease: "expo.out" },
          0.12
        );

        tl.to(
          ".intro-line",
          { scaleX: 1, opacity: 0.9, duration: 0.48, ease: "power3.inOut" },
          0.46
        );

        tl.to(
          ".intro-portrait-stage",
          { opacity: 0.92, x: 0, scale: 1, duration: 0.78, ease: "power3.out" },
          0.88
        );

        tl.to(
          nameChars,
          {
            yPercent: -110,
            rotateX: 72,
            opacity: 0,
            duration: 0.34,
            stagger: 0.016,
            ease: "power2.in",
            transformPerspective: 900,
            transformOrigin: "50% 100%",
          },
          1.86
        );

        tl.to(
          portChars,
          { yPercent: 0, rotateX: 0, opacity: 1, duration: 0.48, stagger: 0.03, ease: "expo.out" },
          2.02
        );

        tl.to(
          ".intro-center-lock",
          { opacity: 0, y: -14, duration: 0.36, ease: "power2.in" },
          2.92
        );

        tl.to(root, { opacity: 0, duration: 0.48, ease: "power2.out" }, 3.0);
      }, root);
    });

    return () => {
      cancelAnimationFrame(rafId);
      document.body.style.overflow = "";
      tlRef.current?.kill();
      tlRef.current = null;
      ctx?.revert();
    };
  }, [done, finishIntro, playNonce]);

  const handleSkip = () => {
    tlRef.current?.kill();
    finishIntro();
  };

  if (done) return null;

  return (
    <div
      ref={rootRef}
      role="presentation"
      className="fixed inset-0 z-90 flex flex-col justify-center overflow-hidden bg-(--bg)"
    >
      {/* Right-Side Cutout Portrait (matches resting Hero position) */}
      <div className="intro-portrait-stage pointer-events-none absolute inset-x-0 bottom-0 flex h-[54svh] items-end justify-center lg:inset-x-auto lg:inset-y-0 lg:right-0 lg:h-full lg:w-[46vw] lg:max-w-[660px] lg:justify-end lg:pr-[4vw] lg:pt-16">
        {portraitReady && (
          <div
            aria-hidden="true"
            className="portrait-rim-glow pointer-events-none absolute inset-0"
          />
        )}
        <div className="relative h-full w-full max-w-[540px] lg:h-[88svh] lg:max-w-[620px]">
          <CinemaPhoto
            key={portraitSrc}
            src={portraitSrc}
            alt=""
            variant="cutout"
            priority
            onReadyChange={setPortraitReady}
            className="h-full w-full"
            imgClassName="lg:object-right-bottom"
          />
        </div>
      </div>

      {/* Single-Line Name Stage */}
      <div className="intro-center-lock wrap relative z-10 flex w-full flex-col items-center pb-24 text-center lg:items-start lg:pb-0 lg:text-left">
        <div className="relative inline-grid place-items-center lg:place-items-start">
          <div className="col-start-1 row-start-1 overflow-hidden py-2">
            <div className="t-display flex flex-nowrap items-center justify-center whitespace-nowrap text-(--ink) lg:justify-start">
              {NAME_CHARS.map((ch, idx) => (
                <span
                  key={`nm-${idx}`}
                  className={`intro-name-char inline-block will-change-transform ${
                    idx > 12 ? "italic text-(--accent)" : ""
                  }`}
                >
                  {ch === " " ? "\u00A0" : ch}
                </span>
              ))}
            </div>
          </div>

          <div className="col-start-1 row-start-1 overflow-hidden py-2">
            <div className="t-display flex flex-nowrap items-center justify-center whitespace-nowrap italic text-(--accent) lg:justify-start">
              {PORTFOLIO_CHARS.map((ch, idx) => (
                <span
                  key={`pt-${idx}`}
                  className="intro-port-char inline-block will-change-transform"
                >
                  {ch}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="intro-line mt-6 h-px w-48 origin-left bg-linear-to-r from-(--accent) via-(--accent) to-transparent sm:w-64" />
      </div>

      <button
        type="button"
        onClick={handleSkip}
        className="t-label absolute bottom-6 left-6 z-20 cursor-pointer border-b border-transparent pb-1 text-(--ink-muted) transition-colors hover:border-(--accent) hover:text-(--ink)"
      >
        Skip
      </button>
    </div>
  );
}
