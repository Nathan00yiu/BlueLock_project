"use client";

import React, { useEffect, useRef } from "react";
import { PEAK_MOMENTS, type PeakMoment } from "@/data/moments";

interface MetavisionHudProps {
  activeMoment: PeakMoment | null;
  flashTick: number;
  reducedMotion: boolean;
  onSelectMoment: (moment: PeakMoment) => void;
}

/**
 * Global Metavision HUD Scrub + Impact Frame Flash:
 * - Subtle right-edge tactical radar rail & live pitch-grid coordinates updated via scroll rAF (0 React re-renders).
 * - Brief monochrome impact frame snap when locking into a new pinned moment (gated behind prefers-reduced-motion).
 */
export default function MetavisionHud({
  activeMoment,
  flashTick,
  reducedMotion,
  onSelectMoment,
}: MetavisionHudProps) {
  const coordRef = useRef<HTMLSpanElement | null>(null);
  const barFillRef = useRef<HTMLDivElement | null>(null);
  const radarDotRef = useRef<HTMLDivElement | null>(null);
  const flashRef = useRef<HTMLDivElement | null>(null);

  const accent = activeMoment ? activeMoment.accentColor : "#00D1FF";

  // Live scroll-driven pitch coordinates & progress bar without React state churn
  useEffect(() => {
    let rafId = 0;

    const updateTelemetry = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const pct = Math.min(1, Math.max(0, window.scrollY / maxScroll));

      if (barFillRef.current) {
        barFillRef.current.style.transform = `scaleY(${pct.toFixed(4)})`;
      }
      if (coordRef.current) {
        const pitchX = (pct * 105).toFixed(1).padStart(5, "0");
        const pitchY = (34 + Math.sin(pct * Math.PI * 5) * 22).toFixed(1).padStart(4, "0");
        coordRef.current.textContent = `X:${pitchX}m Y:${pitchY}m // ${Math.round(pct * 100)}%`;
      }
      if (radarDotRef.current) {
        const xPct = 15 + pct * 70;
        const yPct = 50 + Math.sin(pct * Math.PI * 4) * 30;
        radarDotRef.current.style.left = `${xPct.toFixed(1)}%`;
        radarDotRef.current.style.top = `${yPct.toFixed(1)}%`;
      }
    };

    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        updateTelemetry();
      });
    };

    updateTelemetry();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  // Brief manga impact frame flash (monochrome/invert snap) on moment lock-in
  useEffect(() => {
    if (flashTick === 0 || reducedMotion || !flashRef.current) return;
    const el = flashRef.current;
    el.style.transition = "none";
    el.style.opacity = "0.24";
    const t1 = window.setTimeout(() => {
      el.style.transition = "opacity 170ms cubic-bezier(0.22, 1, 0.36, 1)";
      el.style.opacity = "0";
    }, 45);
    return () => window.clearTimeout(t1);
  }, [flashTick, reducedMotion]);

  return (
    <>
      {/* Manga Impact Frame Flash Overlay (gated behind !reducedMotion) */}
      {!reducedMotion && (
        <div
          ref={flashRef}
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[48] opacity-0 mix-blend-difference bg-manga-white"
        />
      )}

      {/* Subtle Bottom-Left Metavision Tactical Pitch Radar + Coordinate Readout (appears once inside Moments 01–10 so Hero bottom-left stays uncluttered) */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed bottom-4 left-5 z-[42] hidden xl:flex items-center gap-3 px-3 py-2 border border-manga-white/15 bg-pitch/85 backdrop-blur-sm transition-all duration-300 ${
          activeMoment
            ? "opacity-100 translate-y-0"
            : "opacity-0 translate-y-3"
        }`}
      >
        {/* Mini tactical pitch radar */}
        <div className="relative w-14 h-9 border border-manga-white/25 overflow-hidden bg-pitch">
          <div className="absolute inset-y-0 left-1/2 w-[1px] bg-manga-white/20" />
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full border border-manga-white/20" />
          <div
            ref={radarDotRef}
            className="absolute w-1.5 h-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full transition-colors duration-300"
            style={{
              left: "15%",
              top: "50%",
              backgroundColor: accent,
              boxShadow: `0 0 8px ${accent}`,
            }}
          />
        </div>

        <div className="font-mono text-[9px] tracking-[0.2em] uppercase leading-tight">
          <span className="block text-manga-white/45">METAVISION // PITCH HUD</span>
          <span
            ref={coordRef}
            className="block font-semibold mt-0.5 transition-colors duration-300"
            style={{ color: accent }}
          >
            X:000.0m Y:34.0m // 0%
          </span>
        </div>
      </div>

      {/* Subtle Right-Edge 10-Node Telemetry Scrub Rail */}
      <aside
        aria-label="Moments progress navigation"
        className="fixed right-3 top-1/2 -translate-y-1/2 z-[42] hidden xl:flex flex-col items-center gap-2 py-3 px-1.5"
      >
        <div className="relative w-[2px] h-44 bg-manga-white/15 overflow-hidden mb-1">
          <div
            ref={barFillRef}
            className="absolute inset-0 origin-top transition-colors duration-300"
            style={{
              backgroundColor: accent,
              boxShadow: `0 0 10px ${accent}`,
              transform: "scaleY(0)",
            }}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          {PEAK_MOMENTS.map((m) => {
            const isCurrent = activeMoment?.id === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => onSelectMoment(m)}
                title={`${m.index} // ${m.character}`}
                aria-label={`Jump to ${m.character}`}
                className="group relative flex items-center justify-center w-3 h-3 cursor-pointer"
              >
                <span
                  className="block transition-all duration-200"
                  style={{
                    width: isCurrent ? "8px" : "4px",
                    height: isCurrent ? "8px" : "4px",
                    backgroundColor: isCurrent
                      ? m.accentColor
                      : "rgba(245,245,245,0.28)",
                    boxShadow: isCurrent ? `0 0 10px ${m.accentColor}` : "none",
                  }}
                />
              </button>
            );
          })}
        </div>
      </aside>
    </>
  );
}
