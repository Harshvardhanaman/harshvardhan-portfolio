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
      aria-label={on ? "Mute room sound" : "Enable subtle room sound"}
      className="btn-outline t-label cursor-pointer"
    >
      <span className="flex h-3 items-end gap-[2.5px]" aria-hidden="true">
        <span
          className={`w-[2px] rounded-full transition-all duration-300 ${
            on ? "eq-bar-1 bg-(--accent)" : "h-1 bg-(--ink-muted)"
          }`}
        />
        <span
          className={`w-[2px] rounded-full transition-all duration-300 ${
            on ? "eq-bar-2 bg-(--accent)" : "h-2 bg-(--ink-muted)"
          }`}
        />
        <span
          className={`w-[2px] rounded-full transition-all duration-300 ${
            on ? "eq-bar-3 bg-(--accent)" : "h-1 bg-(--ink-muted)"
          }`}
        />
      </span>
      <span className="hidden sm:inline">{on ? "Sound On" : "Sound Off"}</span>
    </button>
  );
}
