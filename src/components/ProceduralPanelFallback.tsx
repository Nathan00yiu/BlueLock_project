"use client";

import React from "react";
import type { PeakMoment } from "@/data/moments";

interface ProceduralPanelFallbackProps {
  moment: PeakMoment;
  panelIndex?: string;
  panelTitle?: string;
  comingSoon?: boolean;
}

/**
 * High-contrast monochrome + glowing ego accent SVG fallback.
 * Used both as a resilient fallback if an image fails to load and as a sleek
 * editorial placeholder for upcoming Batch 2–4 panel slots (02–05).
 */
export default function ProceduralPanelFallback({
  moment,
  panelIndex,
  panelTitle,
  comingSoon = false,
}: ProceduralPanelFallbackProps) {
  const rays = Array.from({ length: 28 }, (_, i) => {
    const angle = (i / 28) * Math.PI * 2;
    const x1 = 480 + Math.cos(angle) * 140;
    const y1 = 270 + Math.sin(angle) * 95;
    const x2 = 480 + Math.cos(angle) * 620;
    const y2 = 270 + Math.sin(angle) * 420;
    return { x1, y1, x2, y2, accent: i % 5 === 0 };
  });

  return (
    <svg
      viewBox="0 0 960 540"
      className="w-full h-full object-cover bg-pitch"
      role="img"
      aria-label={panelTitle ? `${moment.character} — ${panelTitle}` : moment.panelAlt}
    >
      <defs>
        <pattern
          id={`halftone-${moment.id}-${panelIndex ?? "01"}`}
          width="8"
          height="8"
          patternUnits="userSpaceOnUse"
        >
          <circle cx="2" cy="2" r="1.2" fill="#F5F5F5" fillOpacity="0.16" />
        </pattern>
        <radialGradient
          id={`glow-${moment.id}-${panelIndex ?? "01"}`}
          cx="50%"
          cy="50%"
          r="52%"
        >
          <stop offset="0%" stopColor={moment.accentColor} stopOpacity="0.45" />
          <stop offset="45%" stopColor={moment.secondaryColor} stopOpacity="0.14" />
          <stop offset="100%" stopColor="#050507" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="960" height="540" fill="#050507" />
      <rect width="960" height="540" fill={`url(#halftone-${moment.id}-${panelIndex ?? "01"})`} />
      <rect width="960" height="540" fill={`url(#glow-${moment.id}-${panelIndex ?? "01"})`} />

      {/* Radial kinetic speed lines */}
      <g strokeLinecap="square">
        {rays.map((ray, idx) => (
          <line
            key={idx}
            x1={ray.x1}
            y1={ray.y1}
            x2={ray.x2}
            y2={ray.y2}
            stroke={ray.accent ? moment.accentColor : "#F5F5F5"}
            strokeOpacity={ray.accent ? 0.65 : 0.18}
            strokeWidth={ray.accent ? 2.2 : 1.0}
          />
        ))}
      </g>

      {/* Angled manga shatter framing */}
      <polygon
        points="60,40 920,20 890,500 30,520"
        fill="none"
        stroke="#F5F5F5"
        strokeOpacity="0.18"
        strokeWidth="1.5"
      />
      <polygon
        points="480,105 605,195 558,342 402,342 355,195"
        fill="none"
        stroke={moment.accentColor}
        strokeWidth="2.5"
        strokeOpacity="0.85"
      />

      {/* High-contrast impact silhouette text */}
      <text
        x="480"
        y="258"
        textAnchor="middle"
        fill="#F5F5F5"
        fontSize={comingSoon ? "84" : "114"}
        fontWeight="900"
        fontFamily="Impact, Arial Narrow, sans-serif"
        letterSpacing="6"
        opacity="0.92"
      >
        {comingSoon ? `PANEL ${panelIndex ?? "02"}` : moment.impactWord}
      </text>
      <text
        x="480"
        y="314"
        textAnchor="middle"
        fill={moment.accentColor}
        fontSize="18"
        fontWeight="700"
        fontFamily="monospace"
        letterSpacing="6"
      >
        {panelTitle
          ? `${moment.character} // ${panelTitle.toUpperCase()}`
          : `${moment.index} // ${moment.character} ${moment.jerseyNumber}`}
      </text>
      {comingSoon && (
        <text
          x="480"
          y="354"
          textAnchor="middle"
          fill="#F5F5F5"
          fillOpacity="0.55"
          fontSize="13"
          fontFamily="monospace"
          letterSpacing="5"
        >
          ARCHIVE SLOT RESERVED — OFFICIAL MANGA DROP UPCOMING
        </text>
      )}
    </svg>
  );
}
