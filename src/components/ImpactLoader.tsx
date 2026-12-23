"use client";

import React, { useEffect, useState } from "react";

interface ImpactLoaderProps {
  reducedMotion: boolean;
  onComplete?: () => void;
}

/**
 * Custom Impact Loader (0–1.8s)
 * Stark blue pentagon + Metavision eye reticle locks in with kinetic pulse,
 * flashes halftone speed lines, and slices open diagonally into the hero.
 */
export default function ImpactLoader({
  reducedMotion,
  onComplete,
}: ImpactLoaderProps) {
  const [phase, setPhase] = useState<"lock" | "flash" | "slice" | "done">("lock");

  useEffect(() => {
    if (reducedMotion) {
      const quickTimer = window.setTimeout(() => {
        setPhase("done");
        onComplete?.();
      }, 220);
      return () => window.clearTimeout(quickTimer);
    }

    const t1 = window.setTimeout(() => setPhase("flash"), 780);
    const t2 = window.setTimeout(() => setPhase("slice"), 1220);
    const t3 = window.setTimeout(() => {
      setPhase("done");
      onComplete?.();
    }, 1750);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [reducedMotion, onComplete]);

  if (phase === "done") return null;

  const isSlicing = phase === "slice";
  const isFlashing = phase === "flash";

  return (
    <div
      role="status"
      aria-label="Loading Blue Lock Peak Moments"
      className="fixed inset-0 z-[100] pointer-events-none overflow-hidden select-none"
    >
      {/* Top-left diagonal blade */}
      <div
        className="absolute inset-0 bg-pitch transition-transform duration-500 ease-[cubic-bezier(0.77,0,0.175,1)]"
        style={{
          clipPath: "polygon(0 0, 100% 0, 100% 48%, 0 62%)",
          transform: isSlicing ? "translate3d(-10%, -105%, 0)" : "translate3d(0,0,0)",
        }}
      >
        <div className="absolute inset-0 halftone-overlay opacity-40" />
      </div>

      {/* Bottom-right diagonal blade */}
      <div
        className="absolute inset-0 bg-pitch transition-transform duration-500 ease-[cubic-bezier(0.77,0,0.175,1)]"
        style={{
          clipPath: "polygon(0 62%, 100% 48%, 100% 100%, 0 100%)",
          transform: isSlicing ? "translate3d(10%, 105%, 0)" : "translate3d(0,0,0)",
        }}
      >
        <div className="absolute inset-0 halftone-overlay opacity-40" />
      </div>

      {/* Diagonal electric cyan slice beam */}
      <div
        className={`absolute left-[-10%] top-[55%] w-[120%] h-[3px] bg-ego-cyan shadow-[0_0_24px_#00D1FF,0_0_60px_#0066FF] origin-center transition-all duration-300 ${
          isFlashing || isSlicing ? "opacity-100 scale-x-100" : "opacity-0 scale-x-0"
        }`}
        style={{ transform: "rotate(-6.5deg)" }}
      />

      {/* Halftone kinetic speed-line flash burst */}
      <div
        className={`absolute inset-0 speed-lines-bg transition-opacity duration-200 ${
          isFlashing ? "opacity-90" : "opacity-0"
        }`}
        style={{
          backgroundImage:
            "repeating-linear-gradient(-16deg, transparent 0px, transparent 14px, rgba(0, 209, 255, 0.22) 14px, rgba(0, 209, 255, 0.22) 16px)",
        }}
      />

      {/* Central Pentagon / Metavision Eye Reticle */}
      <div
        className={`absolute inset-0 flex flex-col items-center justify-center transition-all duration-300 ${
          isSlicing ? "opacity-0 scale-125" : "opacity-100 scale-100"
        }`}
      >
        <div className="relative w-32 h-32 md:w-40 md:h-40 flex items-center justify-center">
          {/* Outer rotating pentagon ring */}
          <svg
            viewBox="0 0 160 160"
            className={`w-full h-full ${
              isFlashing ? "scale-110" : "animate-reticle-pulse"
            } transition-transform duration-200`}
            fill="none"
          >
            {/* Blue Lock Pentagon */}
            <polygon
              points="80,10 146,58 121,136 39,136 14,58"
              stroke="#00D1FF"
              strokeWidth="2.2"
              className="drop-shadow-[0_0_12px_rgba(0,209,255,0.85)]"
            />
            <polygon
              points="80,22 134,62 114,126 46,126 26,62"
              stroke="#F5F5F5"
              strokeWidth="0.9"
              strokeDasharray="6 4"
              opacity="0.7"
            />
            {/* Tactical crosshairs */}
            <line x1="80" y1="0" x2="80" y2="28" stroke="#00D1FF" strokeWidth="1.5" />
            <line x1="80" y1="132" x2="80" y2="160" stroke="#00D1FF" strokeWidth="1.5" />
            <line x1="0" y1="80" x2="28" y2="80" stroke="#00D1FF" strokeWidth="1.5" />
            <line x1="132" y1="80" x2="160" y2="80" stroke="#00D1FF" strokeWidth="1.5" />

            {/* Metavision Eye Core */}
            <path
              d="M38 80 Q80 46 122 80 Q80 114 38 80 Z"
              stroke="#F5F5F5"
              strokeWidth="1.8"
              fill="rgba(0, 209, 255, 0.08)"
            />
            <circle
              cx="80"
              cy="80"
              r="14"
              stroke="#00D1FF"
              strokeWidth="2.2"
              fill="#050507"
            />
            <circle cx="80" cy="80" r="5" fill="#00D1FF" />
          </svg>
        </div>

        <div className="mt-5 flex items-center gap-3 font-mono text-[11px] tracking-[0.28em] uppercase">
          <span className="inline-block w-2 h-2 bg-ego-cyan shadow-[0_0_10px_#00D1FF]" />
          <span className="text-manga-white/90">
            {isFlashing ? "EGO LOCK // ENGAGED" : "BLUE LOCK // INITIALIZING"}
          </span>
        </div>
      </div>
    </div>
  );
}
