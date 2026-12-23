"use client";

import React from "react";

interface HeroSectionProps {
  onEnterFlow: () => void;
  isTouchDevice: boolean;
}

export default function HeroSection({
  onEnterFlow,
  isTouchDevice,
}: HeroSectionProps) {
  return (
    <section
      id="hero"
      className="relative z-10 min-h-screen w-full flex flex-col justify-between px-6 md:px-12 pt-24 pb-10 select-none overflow-hidden"
    >
      {/* Editorial framing corner reticles */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-6 md:inset-10 border border-manga-white/[0.06]"
      >
        <div className="absolute -top-[1px] -left-[1px] w-5 h-5 border-t-2 border-l-2 border-ego-cyan/70" />
        <div className="absolute -top-[1px] -right-[1px] w-5 h-5 border-t-2 border-r-2 border-ego-cyan/70" />
        <div className="absolute -bottom-[1px] -left-[1px] w-5 h-5 border-b-2 border-l-2 border-ego-cyan/70" />
        <div className="absolute -bottom-[1px] -right-[1px] w-5 h-5 border-b-2 border-r-2 border-ego-cyan/70" />
      </div>

      {/* Top minimal meta line */}
      <div className="relative z-10 max-w-[1440px] w-full mx-auto flex items-center justify-between font-mono text-[10px] md:text-[11px] tracking-[0.26em] uppercase text-manga-white/50">
        <span>00 // THE EGOIST&apos;S CANVAS</span>
        <span className="hidden md:inline text-ego-cyan/80">
          {isTouchDevice
            ? "TOUCH MODE // AURA ACTIVE"
            : "MOVE CURSOR TO DISRUPT EGO FIELD"}
        </span>
      </div>

      {/* Center Minimal Floating Title (lets the central WebGL Blue Aura shine) */}
      <div className="relative z-10 max-w-[1440px] w-full mx-auto flex flex-col items-center text-center my-auto py-12 pointer-events-none">
        <div className="inline-flex items-center gap-3 px-4 py-1 mb-5 border border-ego-cyan/35 bg-pitch/50 backdrop-blur-[2px] manga-cut-badge">
          <span className="w-1.5 h-1.5 bg-ego-cyan shadow-[0_0_8px_#00D1FF]" />
          <span className="font-mono text-[10px] md:text-xs tracking-[0.3em] uppercase text-ego-cyan">
            STRIKER EVOLUTION ARCHIVE // VOL. 01
          </span>
        </div>

        <h1 className="font-impact text-[15vw] sm:text-[11.5vw] md:text-[8.6rem] font-black uppercase tracking-[-0.03em] text-manga-white drop-shadow-[0_0_40px_rgba(0,209,255,0.22)]">
          BLUE LOCK
          <span className="block text-[5.8vw] sm:text-[4.2vw] md:text-[2.85rem] tracking-[0.22em] text-ego-cyan mt-2 font-bold">
            {"// PEAK MOMENTS"}
          </span>
        </h1>

        <p className="mt-6 max-w-lg font-mono text-xs md:text-[13px] leading-relaxed tracking-[0.08em] text-manga-white/65">
          Twelve decisive awakenings rendered in authentic monochrome manga ink,
          kinetic panel choreography, and high-voltage ego aura. Scroll to enter
          the pinned sequence.
        </p>
      </div>

      {/* Bottom Scroll Cue + Coordinates */}
      <div className="relative z-10 max-w-[1440px] w-full mx-auto flex items-end justify-between gap-4">
        <div className="hidden sm:flex flex-col gap-1 font-mono text-[10px] tracking-[0.22em] uppercase text-manga-white/40">
          <span>FIELD // 35.6762° N, 139.6503° E</span>
          <span>PARTICLES // GLSL CURL-NOISE + SPRING</span>
        </div>

        <button
          type="button"
          onClick={onEnterFlow}
          className="mx-auto sm:mx-0 group flex flex-col items-center gap-2.5 text-manga-white/80 hover:text-ego-cyan transition-colors cursor-pointer"
        >
          <span className="font-mono text-[11px] tracking-[0.32em] uppercase">
            SCROLL TO ENTER FLOW
          </span>
          <span className="relative w-[1px] h-10 bg-manga-white/25 overflow-hidden">
            <span className="absolute top-0 left-0 w-full h-5 bg-ego-cyan shadow-[0_0_10px_#00D1FF] group-hover:translate-y-5 transition-transform duration-500" />
          </span>
        </button>

        <div className="hidden sm:flex flex-col items-end gap-1 font-mono text-[10px] tracking-[0.22em] uppercase text-manga-white/40">
          <span>MOMENTS // 01 — 12</span>
          <span className="text-ego-cyan/75">PHASE 01 ACTIVE</span>
        </div>
      </div>
    </section>
  );
}
