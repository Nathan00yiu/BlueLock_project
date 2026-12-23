"use client";

import React from "react";
import Link from "next/link";

interface NavigationHudProps {
  activeLabel: string;
  activeAccent: string;
  audioEnabled: boolean;
  onToggleAudio: () => void;
  onJumpToIndex: () => void;
}

export default function NavigationHud({
  activeLabel,
  activeAccent,
  audioEnabled,
  onToggleAudio,
  onJumpToIndex,
}: NavigationHudProps) {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 px-5 md:px-10 py-4 pointer-events-none">
      <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-4">
        {/* Top-left editorial identity & live aura telemetry */}
        <div className="pointer-events-auto flex items-center gap-3 md:gap-5">
          <a
            href="#hero"
            className="group flex items-center gap-2.5 text-manga-white hover:text-ego-cyan transition-colors"
          >
            <span
              className="inline-block w-2.5 h-2.5 transition-colors duration-300"
              style={{
                backgroundColor: activeAccent,
                boxShadow: `0 0 12px ${activeAccent}`,
                clipPath: "polygon(50% 0%, 100% 38%, 82% 100%, 18% 100%, 0% 38%)",
              }}
            />
            <span className="font-impact text-xl md:text-2xl tracking-wider uppercase font-extrabold">
              BLUE LOCK
            </span>
          </a>

          <span className="hidden sm:inline-block h-4 w-[1px] bg-manga-white/20" />

          <button
            type="button"
            onClick={onJumpToIndex}
            className="hidden sm:flex items-center gap-2 font-mono text-[11px] tracking-[0.22em] uppercase text-manga-white/70 hover:text-manga-white transition-colors"
          >
            <span className="text-manga-white/40">ACTIVE //</span>
            <span
              className="transition-colors duration-300 font-semibold"
              style={{ color: activeAccent }}
            >
              {activeLabel}
            </span>
          </button>
        </div>

        {/* Top-right controls: Audio toggle + ARENA [SOON] */}
        <nav
          aria-label="Primary controls"
          className="pointer-events-auto flex items-center gap-2.5 md:gap-3.5"
        >
          <button
            type="button"
            onClick={onToggleAudio}
            aria-pressed={audioEnabled}
            className="manga-cut-badge flex items-center gap-2 px-3.5 py-1.5 border text-[11px] font-mono tracking-[0.18em] uppercase transition-all bg-pitch/80 backdrop-blur-sm hover:border-ego-cyan"
            style={{
              borderColor: audioEnabled ? activeAccent : "rgba(245,245,245,0.22)",
              color: audioEnabled ? activeAccent : "#F5F5F5",
            }}
          >
            <span className="flex items-end gap-[2px] h-3 w-3.5" aria-hidden="true">
              <span
                className="w-[2px] transition-all duration-200"
                style={{
                  height: audioEnabled ? "100%" : "30%",
                  backgroundColor: audioEnabled ? activeAccent : "rgba(245,245,245,0.45)",
                }}
              />
              <span
                className="w-[2px] transition-all duration-200"
                style={{
                  height: audioEnabled ? "65%" : "30%",
                  backgroundColor: audioEnabled ? activeAccent : "rgba(245,245,245,0.45)",
                }}
              />
              <span
                className="w-[2px] transition-all duration-200"
                style={{
                  height: audioEnabled ? "90%" : "30%",
                  backgroundColor: audioEnabled ? activeAccent : "rgba(245,245,245,0.45)",
                }}
              />
            </span>
            <span>{audioEnabled ? "AUDIO: ON" : "AUDIO: OFF"}</span>
          </button>

          <Link
            href="/play"
            data-status="coming-soon"
            title="Phase 2 — Playable 3D Soccer Arena (Coming Soon)"
            className="manga-cut-badge flex items-center gap-2 px-3.5 py-1.5 border border-dashed border-manga-white/25 bg-pitch/70 backdrop-blur-sm font-mono text-[11px] tracking-[0.18em] uppercase text-manga-white/55 hover:text-ego-cyan hover:border-ego-cyan/60 transition-colors"
          >
            <span className="w-1.5 h-1.5 bg-manga-white/40" aria-hidden="true" />
            <span>ARENA [SOON]</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
