"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { BladeStar } from "@/components/BatEmblems";
import { CinemaPhoto } from "@/components/CinemaPhoto";

const NAME_CHARS = Array.from("HARSHVARDHAN AMAN");
const PORTFOLIO_CHARS = Array.from("PORTFOLIO");

// Runs on every fresh page open / F5 reload; skips when returning softly via <Link>.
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
          rotateX: -75,
          opacity: 0,
          transformPerspective: 900,
          transformOrigin: "50% 0%",
        });

        gsap.set(".intro-scan-bar", { scaleX: 0, opacity: 0 });
        gsap.set(".intro-portrait-stage", { opacity: 0, y: 18, scale: 1.03 });
        gsap.set(root, { opacity: 1 });

        const tl = gsap.timeline({ onComplete: finishIntro });
        tlRef.current = tl;

        tl.to(
          nameChars,
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.56,
            stagger: 0.036,
            ease: "expo.out",
          },
          0.1
        );

        tl.to(
          ".intro-scan-bar",
          {
            scaleX: 1,
            opacity: 0.95,
            duration: 0.5,
            ease: "power3.inOut",
          },
          0.44
        );

        tl.to(
          ".intro-portrait-stage",
          {
            opacity: 0.85,
            y: 0,
            scale: 1,
            duration: 0.72,
            ease: "power3.out",
          },
          0.92
        );

        tl.to(
          nameChars,
          {
            yPercent: -110,
            rotateX: 75,
            opacity: 0,
            duration: 0.36,
            stagger: 0.018,
            ease: "power2.in",
            transformPerspective: 900,
            transformOrigin: "50% 100%",
          },
          1.85
        );

        tl.to(
          portChars,
          {
            yPercent: 0,
            rotateX: 0,
            opacity: 1,
            duration: 0.48,
            stagger: 0.032,
            ease: "expo.out",
          },
          2.02
        );

        tl.to(
          ".intro-center-lock",
          {
            opacity: 0,
            y: -14,
            duration: 0.38,
            ease: "power2.in",
          },
          2.95
        );

        tl.to(
          root,
          {
            opacity: 0,
            duration: 0.48,
            ease: "power2.out",
          },
          3.05
        );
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
      className="fixed inset-0 z-[90] flex items-center justify-center overflow-hidden bg-[#000000]"
    >
      <div className="intro-portrait-stage pointer-events-none absolute inset-x-0 top-0 flex h-[74svh] min-h-[450px] max-h-[680px] items-end justify-center pt-16">
        {portraitReady && (
          <div
            aria-hidden="true"
            className="portrait-radial-glow pointer-events-none absolute inset-x-0 bottom-0 mx-auto h-[520px] w-[520px] max-w-full"
          />
        )}
        <div className="relative h-full w-full max-w-[540px]">
          <CinemaPhoto
            key={portraitSrc}
            src={portraitSrc}
            alt=""
            variant="cutout"
            priority
            onReadyChange={setPortraitReady}
            className="h-full w-full"
          />
        </div>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_78%_68%_at_50%_55%,rgba(0,0,0,0.1)_0%,rgba(0,0,0,0.9)_94%)]" />
      </div>

      <div className="intro-center-lock relative z-10 flex w-full max-w-[94vw] flex-col items-center justify-center px-3 text-center">
        <div className="relative grid w-full place-items-center">
          <div className="col-start-1 row-start-1 overflow-hidden py-1">
            <div className="hero-name-line font-name flex flex-nowrap items-center justify-center whitespace-nowrap uppercase text-[#ffffff]">
              {NAME_CHARS.map((ch, idx) => (
                <span
                  key={`nm-${idx}`}
                  className="intro-name-char inline-block will-change-transform"
                >
                  {ch === " " ? "\u00A0" : ch}
                </span>
              ))}
            </div>
          </div>

          <div className="col-start-1 row-start-1 overflow-hidden py-1">
            <div className="intro-portfolio-line font-name flex flex-nowrap items-center justify-center whitespace-nowrap uppercase text-[var(--accent)]">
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

        <div className="intro-scan-bar mt-5 flex w-48 origin-left items-center gap-3 text-[var(--accent)] sm:w-72">
          <span className="h-[1.5px] flex-1 bg-gradient-to-r from-transparent via-[var(--accent)] to-[var(--accent)]" />
          <BladeStar className="h-3 w-3 shrink-0" />
          <span className="h-[1.5px] flex-1 bg-gradient-to-l from-transparent via-[var(--accent)] to-[var(--accent)]" />
        </div>
      </div>

      <button
        type="button"
        onClick={handleSkip}
        className="absolute bottom-6 left-6 z-20 cursor-pointer border-b border-transparent pb-1 text-[11px] font-medium uppercase tracking-[0.2em] text-[#b3b3b3] transition-colors hover:border-[var(--accent)] hover:text-[#ffffff]"
      >
        Skip
      </button>
    </div>
  );
}
