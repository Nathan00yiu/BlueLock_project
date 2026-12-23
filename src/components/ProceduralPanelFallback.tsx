"use client";

import React from "react";
import type { PeakMoment } from "@/data/moments";

interface ProceduralPanelFallbackProps {
  moment: PeakMoment;
}

/**
 * High-contrast monochrome + glowing ego accent SVG fallback.
 * Guarantees every panel renders with authentic manga impact styling
 * even if a local artwork image is absent or fails to load.
 */
export default function ProceduralPanelFallback({
  moment,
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
      aria-label={moment.panelAlt}
    >
      <defs>
        <pattern
          id={`halftone-${moment.id}`}
          width="8"
          height="8"
          patternUnits="userSpaceOnUse"
        >
          <circle cx="2" cy="2" r="1.2" fill="#F5F5F5" fillOpacity="0.16" />
        </pattern>
        <radialGradient id={`glow-${moment.id}`} cx="50%" cy="50%" r="52%">
          <stop offset="0%" stopColor={moment.accentColor} stopOpacity="0.55" />
          <stop offset="45%" stopColor={moment.secondaryColor} stopOpacity="0.16" />
          <stop offset="100%" stopColor="#050507" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="960" height="540" fill="#050507" />
      <rect width="960" height="540" fill={`url(#halftone-${moment.id})`} />
      <rect width="960" height="540" fill={`url(#glow-${moment.id})`} />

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
            strokeOpacity={ray.accent ? 0.7 : 0.2}
            strokeWidth={ray.accent ? 2.4 : 1.1}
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
        y="265"
        textAnchor="middle"
        fill="#F5F5F5"
        fontSize="118"
        fontWeight="900"
        fontFamily="Impact, Arial Narrow, sans-serif"
        letterSpacing="6"
        opacity="0.92"
      >
        {moment.impactWord}
      </text>
      <text
        x="480"
        y="322"
        textAnchor="middle"
        fill={moment.accentColor}
        fontSize="20"
        fontWeight="700"
        fontFamily="monospace"
        letterSpacing="8"
      >
        {`${moment.index} // ${moment.character} ${moment.jerseyNumber}`}
      </text>
    </svg>
  );
}
