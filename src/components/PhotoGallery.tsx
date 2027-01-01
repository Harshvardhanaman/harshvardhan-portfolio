"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ChevronLeft, ChevronRight, Columns2, Expand, Film, LayoutGrid, X } from "lucide-react";
import { soundEngine } from "@/lib/soundEngine";

gsap.registerPlugin(ScrollTrigger);

interface MediaItem {
  fileId: string;
  title: string;
  url: string;
  thumbUrl: string;
  fullUrl: string;
  width: number | null;
  height: number | null;
  isVideo: boolean;
  uploadedAt: string;
  takenDate?: string | null;
}

interface PhotoGalleryProps {
  folder: "campus" | "travel" | "projects" | "portraits" | "broll";
  heading?: string;
  fallbackAlt?: string;
  emptyTitle?: string;
  emptyHint?: string;
  hideWhenEmpty?: boolean;
  defaultView?: "editorial" | "grid";
}

function getVisibleDate(item: MediaItem): string {
  return (item.takenDate || "").trim();
}

export function PhotoGallery({
  folder,
  heading,
  fallbackAlt = "Gallery photograph",
  emptyTitle = "Coming Soon",
  emptyHint = "New photographs will appear here shortly.",
  hideWhenEmpty = false,
  defaultView = "editorial",
}: PhotoGalleryProps) {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [viewMode, setViewMode] = useState<"editorial" | "grid">(defaultView);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const spreadRef = useRef<HTMLDivElement | null>(null);
  const rightColRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const res = await fetch(`/api/media/gallery?folder=${encodeURIComponent(folder)}`, {
          cache: "no-store",
        });
        const data = await res.json();
        if (!res.ok) {
          if (!cancelled) setError("Unable to load these photographs right now.");
          return;
        }
        if (!cancelled) setItems(Array.isArray(data.items) ? data.items : []);
      } catch {
        if (!cancelled) setError("Unable to load these photographs right now.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [folder]);

  // Subtle camera parallax drift on the right column of the staggered Editorial spread.
  useEffect(() => {
    if (viewMode !== "editorial" || items.length < 2) return;
    const spreadEl = spreadRef.current;
    const rightEl = rightColRef.current;
    if (!spreadEl || !rightEl) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const mm = gsap.matchMedia();
    let raf2 = 0;

    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        mm.add("(min-width: 768px)", () => {
          gsap.fromTo(
            rightEl,
            { y: 24 },
            {
              y: -36,
              ease: "none",
              scrollTrigger: {
                trigger: spreadEl,
                start: "top 85%",
                end: "bottom 20%",
                scrub: 0.6,
              },
            }
          );
        });
      });
    });

    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
      mm.revert();
    };
  }, [items.length, viewMode]);

  const closeLightbox = useCallback(() => setLightboxIdx(null), []);
  const stepLightbox = useCallback(
    (delta: number) => {
      if (items.length === 0) return;
      setLightboxIdx((prev) =>
        prev === null ? null : (prev + delta + items.length) % items.length
      );
      soundEngine.playReelTick();
    },
    [items.length]
  );

  useEffect(() => {
    if (lightboxIdx === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeLightbox();
      else if (event.key === "ArrowRight") stepLightbox(1);
      else if (event.key === "ArrowLeft") stepLightbox(-1);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [lightboxIdx, closeLightbox, stepLightbox]);

  if (loading) {
    return (
      <div className="py-16 text-center">
        <span className="t-label text-(--ink-muted)">Loading gallery</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="plate t-body rounded-xl p-12 text-center text-(--ink-muted)">
        {error}
      </div>
    );
  }

  if (items.length === 0) {
    if (hideWhenEmpty) return null;
    return (
      <div className="plate rounded-xl p-12 text-center">
        <h2 className="t-heading text-(--ink)">{emptyTitle}</h2>
        <p className="t-body mx-auto mt-4 max-w-md text-(--ink-muted)">{emptyHint}</p>
      </div>
    );
  }

  const renderCard = (item: MediaItem, idx: number) => {
    const customTitle = item.title.trim();
    const dateLabel = getVisibleDate(item);
    const hasCaption = Boolean(customTitle || dateLabel);
    const safeAlt = customTitle || `${fallbackAlt} ${idx + 1}`;

    return (
      <figure key={item.fileId} data-hover-sound="true" className="group break-inside-avoid">
        <button
          type="button"
          onClick={() => setLightboxIdx(idx)}
          aria-label={`View ${safeAlt}`}
          className="plate relative block w-full cursor-pointer overflow-hidden rounded-lg p-2 text-left transition-colors duration-300 hover:border-(--accent) focus:outline-none"
        >
          {item.isVideo ? (
            <div className="relative overflow-hidden rounded">
              <video
                src={item.url}
                muted
                loop
                playsInline
                preload="metadata"
                onMouseEnter={(e) => e.currentTarget.play().catch(() => {})}
                onMouseLeave={(e) => e.currentTarget.pause()}
                className="block h-auto w-full object-contain"
              />
              <span className="t-label pointer-events-none absolute left-2 top-2 inline-flex items-center gap-2 rounded bg-black/85 px-2 py-1 text-white">
                <Film className="h-3 w-3 text-(--accent)" />
                Clip
              </span>
            </div>
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={item.thumbUrl}
              alt={safeAlt}
              width={item.width || undefined}
              height={item.height || undefined}
              loading="lazy"
              decoding="async"
              className="block h-auto w-full rounded object-contain transition-transform duration-700 group-hover:scale-[1.025]"
            />
          )}

          <span className="pointer-events-none absolute bottom-4 right-4 inline-flex h-8 w-8 items-center justify-center rounded bg-black/80 text-white opacity-0 transition-opacity duration-200 group-hover:opacity-100">
            <Expand className="h-4 w-4" />
          </span>
        </button>

        {/* Never prints filenames — only shows custom title/date saved in Admin Panel */}
        {hasCaption && (
          <figcaption className="mt-2 flex items-baseline justify-between gap-4 px-1">
            {customTitle ? (
              <span className="t-label truncate text-(--ink)">{customTitle}</span>
            ) : (
              <span />
            )}
            {dateLabel && <span className="t-label shrink-0 text-(--ink-muted)">{dateLabel}</span>}
          </figcaption>
        )}
      </figure>
    );
  };

  const indexed = items.map((item, idx) => ({ item, idx }));
  const leftCol = indexed.filter((entry) => entry.idx % 2 === 0);
  const rightCol = indexed.filter((entry) => entry.idx % 2 === 1);

  const activeItem = lightboxIdx !== null ? items[lightboxIdx] : null;
  const activeTitle = activeItem ? activeItem.title.trim() : "";
  const activeDate = activeItem ? getVisibleDate(activeItem) : "";

  return (
    <div className="space-y-8">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-(--line) pb-6">
        <h2 className="t-heading text-(--ink)">{heading || "Gallery"}</h2>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setViewMode("editorial")}
            className={`t-label cursor-pointer ${
              viewMode === "editorial" ? "btn-outline-active" : "btn-outline"
            }`}
          >
            <Columns2 className="h-4 w-4" />
            <span>Editorial</span>
          </button>

          <button
            type="button"
            onClick={() => setViewMode("grid")}
            className={`t-label cursor-pointer ${
              viewMode === "grid" ? "btn-outline-active" : "btn-outline"
            }`}
          >
            <LayoutGrid className="h-4 w-4" />
            <span>Grid</span>
          </button>
        </div>
      </div>

      {/* Adaptive Natural-Ratio Views */}
      {viewMode === "editorial" ? (
        items.length === 1 ? (
          <div className="mx-auto max-w-3xl">{renderCard(items[0], 0)}</div>
        ) : (
          <div
            ref={spreadRef}
            className="grid grid-cols-1 items-start gap-8 md:grid-cols-2 lg:gap-12"
          >
            <div className="space-y-8 lg:space-y-12">
              {leftCol.map(({ item, idx }) => renderCard(item, idx))}
            </div>
            <div ref={rightColRef} className="space-y-8 md:pt-16 lg:space-y-12">
              {rightCol.map(({ item, idx }) => renderCard(item, idx))}
            </div>
          </div>
        )
      ) : (
        <div className="columns-1 gap-6 space-y-6 sm:columns-2 lg:columns-3">
          {items.map((item, idx) => renderCard(item, idx))}
        </div>
      )}

      {/* Fullscreen Lightbox */}
      {activeItem && lightboxIdx !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeTitle || fallbackAlt}
          onClick={closeLightbox}
          className="fixed inset-0 z-95 flex flex-col items-center justify-center bg-black/95 p-4 sm:p-8"
        >
          <button
            type="button"
            onClick={closeLightbox}
            aria-label="Close"
            className="btn-outline absolute right-6 top-6 z-20 inline-flex h-12 w-12 cursor-pointer items-center justify-center p-0"
          >
            <X className="h-5 w-5" />
          </button>

          {items.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  stepLightbox(-1);
                }}
                aria-label="Previous"
                className="btn-outline absolute left-4 top-1/2 z-20 inline-flex h-12 w-12 -translate-y-1/2 cursor-pointer items-center justify-center p-0"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  stepLightbox(1);
                }}
                aria-label="Next"
                className="btn-outline absolute right-4 top-1/2 z-20 inline-flex h-12 w-12 -translate-y-1/2 cursor-pointer items-center justify-center p-0"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}

          <div
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[82vh] max-w-[90vw] items-center justify-center"
          >
            {activeItem.isVideo ? (
              <video
                src={activeItem.url}
                controls
                autoPlay
                playsInline
                className="max-h-[78vh] max-w-[90vw] rounded-lg object-contain"
              />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={activeItem.fullUrl}
                alt={activeTitle || fallbackAlt}
                className="max-h-[78vh] max-w-[90vw] rounded-lg object-contain"
              />
            )}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-4 text-center">
            {activeTitle && <span className="t-heading text-(--ink)">{activeTitle}</span>}
            {activeDate && <span className="t-label text-(--accent)">{activeDate}</span>}
            <span className="t-label text-(--ink-muted)">
              {String(lightboxIdx + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
