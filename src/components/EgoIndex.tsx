"use client";

import React from "react";
import { PEAK_MOMENTS, type PeakMoment } from "@/data/moments";

interface EgoIndexProps {
  activeMomentId: string | null;
  onSelectMoment: (moment: PeakMoment) => void;
}

export default function EgoIndex({
  activeMomentId,
  onSelectMoment,
}: EgoIndexProps) {
  return (
    <section
      id="ego-index"
      aria-label="Interactive Ego Index"
      className="relative z-10 w-full border-t border-manga-white/15 bg-pitch/90 backdrop-blur-sm py-20 md:py-28 px-5 md:px-10"
    >
      <div className="max-w-[1380px] mx-auto">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 border-b border-manga-white/15 pb-6">
          <div>
            <p className="font-mono text-[11px] tracking-[0.28em] uppercase text-ego-cyan mb-2">
              INDEX // 01–12 DIRECT SCENE JUMP
            </p>
            <h2 className="font-impact text-5xl sm:text-6xl md:text-7xl font-black uppercase text-manga-white tracking-[-0.02em]">
              EGO ARCHIVE
            </h2>
          </div>
          <p className="font-mono text-xs text-manga-white/55 max-w-md leading-relaxed">
            Select any of the 12 strikers below to jump directly into their
            pinned moment sequence and lock the WebGL aura &amp; scroll FX to
            their signature state.
          </p>
        </div>

        {/* Sleek 3x4 Responsive Telemetry Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5">
          {PEAK_MOMENTS.map((moment) => {
            const isActive = activeMomentId === moment.id;
            return (
              <button
                key={moment.id}
                type="button"
                onClick={() => onSelectMoment(moment)}
                className="group relative text-left border bg-pitch/95 p-4 transition-all duration-300 hover:-translate-y-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-ego-cyan"
                style={{
                  borderColor: isActive
                    ? moment.accentColor
                    : "rgba(245, 245, 245, 0.16)",
                  boxShadow: isActive
                    ? `0 0 24px rgba(${moment.accentRgb}, 0.22)`
                    : "none",
                }}
              >
                {/* Accent corner slash */}
                <div
                  aria-hidden="true"
                  className="absolute top-0 right-0 w-10 h-1 transition-all duration-300 group-hover:w-full"
                  style={{ backgroundColor: moment.accentColor }}
                />

                {/* Mini 16:9 panel thumbnail */}
                <div className="relative aspect-[16/9] w-full overflow-hidden mb-3.5 border border-manga-white/15 bg-pitch">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={moment.panelImage}
                    alt={moment.character}
                    loading="lazy"
                    onError={(e) => {
                      const img = e.currentTarget;
                      if (!img.dataset.fallbackUsed) {
                        img.dataset.fallbackUsed = "true";
                        img.src = moment.originalPanelImage;
                      }
                    }}
                    className="w-full h-full object-cover grayscale contrast-125 group-hover:grayscale-0 group-hover:scale-105 transition-all duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-pitch/85 via-transparent to-transparent" />
                  <span
                    className="absolute bottom-1.5 left-2 font-mono text-[10px] font-bold tracking-[0.2em]"
                    style={{ color: moment.accentColor }}
                  >
                    {moment.index} {"//"} {moment.jerseyNumber}
                  </span>
                </div>

                {/* Metadata */}
                <p
                  className="font-mono text-[10px] tracking-[0.22em] uppercase truncate"
                  style={{ color: moment.accentColor }}
                >
                  {moment.impactWord}
                </p>
                <h3 className="font-impact text-2xl font-extrabold uppercase text-manga-white mt-0.5 tracking-wide">
                  {moment.character}
                </h3>
                <p className="font-mono text-[11px] text-manga-white/55 mt-1 truncate">
                  {moment.title}
                </p>

                <div className="mt-4 pt-3 border-t border-manga-white/10 flex items-center justify-between font-mono text-[10px] tracking-[0.18em] uppercase text-manga-white/50">
                  <span>EGO {moment.egoRating}</span>
                  <span
                    className="transition-transform duration-200 group-hover:translate-x-1 font-semibold"
                    style={{ color: moment.accentColor }}
                  >
                    JUMP &rarr;
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
