"use client";

import { useEffect, useState } from "react";
import { soundEngine } from "@/lib/soundEngine";

export function SoundToggle() {
  const [on, setOn] = useState(false);

  useEffect(() => {
    return soundEngine.subscribe(setOn);
  }, []);

  return (
    <button
      type="button"
      data-silent-tap="true"
      onClick={() => soundEngine.toggleAmbient()}
      aria-label={on ? "Mute ambient sound" : "Enable subtle sound and crisp taps"}
      className="royal-pill inline-flex cursor-pointer items-center gap-2.5 px-4 py-2 text-[11px] font-medium uppercase tracking-[0.18em] text-[var(--ink-muted)] transition-all duration-300 hover:border-[var(--accent)] hover:text-[var(--accent)]"
    >
      <span className="flex h-3 items-end gap-[2.5px]" aria-hidden="true">
        <span
          className={`w-[2px] rounded-full transition-all duration-300 ${
            on ? "eq-bar-1 bg-[var(--accent)]" : "h-[4px] bg-[var(--ink-faint)]"
          }`}
        />
        <span
          className={`w-[2px] rounded-full transition-all duration-300 ${
            on ? "eq-bar-2 bg-[var(--accent)]" : "h-[7px] bg-[var(--ink-faint)]"
          }`}
        />
        <span
          className={`w-[2px] rounded-full transition-all duration-300 ${
            on ? "eq-bar-3 bg-[var(--accent)]" : "h-[4px] bg-[var(--ink-faint)]"
          }`}
        />
      </span>
      <span className="hidden sm:inline">{on ? "Sound On" : "Sound Off"}</span>
    </button>
  );
}
