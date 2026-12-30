"use client";

import { useState } from "react";

interface CinemaPhotoProps {
  src: string;
  alt: string;
  variant?: "frame" | "cutout";
  plateNumber?: string;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
  onReadyChange?: (ready: boolean) => void;
}

/**
 * Displays real camera photography seamlessly.
 * - variant="cutout": transparent background PNG/WebP subject silhouette.
 *   Renders nothing if the file is missing (no fake placeholder silhouette), and
 *   reports readiness via onReadyChange so backlight only appears with the real face.
 * - variant="frame": architectural widescreen plate with subtle fallback until uploaded.
 */
export function CinemaPhoto({
  src,
  alt,
  variant = "frame",
  plateNumber,
  className = "",
  imgClassName = "",
  priority = false,
  onReadyChange,
}: CinemaPhotoProps) {
  const [failed, setFailed] = useState(false);

  if (variant === "cutout") {
    if (failed) return null;
    return (
      <div className={`relative flex items-end justify-center ${className}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={alt}
          loading={priority ? "eager" : "lazy"}
          decoding={priority ? "sync" : "async"}
          onLoad={() => onReadyChange?.(true)}
          onError={() => {
            setFailed(true);
            onReadyChange?.(false);
          }}
          className={`cutout-portrait h-full w-auto max-w-full object-contain object-bottom ${imgClassName}`}
        />
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[var(--surface)] ${className}`}>
      {!failed ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={alt}
          loading={priority ? "eager" : "lazy"}
          decoding={priority ? "sync" : "async"}
          onLoad={() => onReadyChange?.(true)}
          onError={() => {
            setFailed(true);
            onReadyChange?.(false);
          }}
          className={`h-full w-full object-cover ${imgClassName}`}
        />
      ) : (
        <div
          aria-hidden="true"
          className="plate-fallback relative flex h-full w-full items-center justify-center"
        >
          <span className="font-display text-5xl tracking-[0.22em] text-[var(--accent)]/25 sm:text-6xl">
            {plateNumber ?? "HA"}
          </span>
        </div>
      )}
    </div>
  );
}
