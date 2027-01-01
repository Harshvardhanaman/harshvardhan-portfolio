"use client";

import { useState } from "react";

interface CinemaPhotoProps {
  src: string;
  alt: string;
  variant?: "frame" | "cutout";
  monogram?: string;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
  onReadyChange?: (ready: boolean) => void;
}

export function CinemaPhoto({
  src,
  alt,
  variant = "frame",
  monogram,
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
    <div className={`relative overflow-hidden bg-(--bg-soft) ${className}`}>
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
          className="flex h-full w-full items-center justify-center bg-linear-to-br from-(--surface) to-(--bg)"
        >
          <span className="t-heading text-(--accent)/35">{monogram ?? ""}</span>
        </div>
      )}
    </div>
  );
}
