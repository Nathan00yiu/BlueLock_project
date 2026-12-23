"use client";

import React, { useEffect, useRef } from "react";
import type { MomentFxType } from "@/data/moments";

export interface ScrollFxSignal {
  /** Normalized scroll progress inside this moment's ScrollTrigger [0..1] */
  progress: number;
  /** Instantaneous scroll velocity magnitude normalized [0..1.5] */
  velocity: number;
  /** True only while this moment section is in or near the viewport */
  active: boolean;
}

interface ScrollFXLayerProps {
  fxType: MomentFxType;
  accentColor: string;
  secondaryColor: string;
  accentRgb: string;
  signalRef: React.MutableRefObject<ScrollFxSignal>;
  isInView: boolean;
  reducedMotion: boolean;
}

/**
 * Lightweight, 60fps per-character Blue Lock scroll FX overlay.
 * Only runs its rAF sync loop when `isInView === true` and updates CSS variables
 * (`--p`, `--v`) directly on the host node so scrolling causes ZERO React re-renders.
 */
export default function ScrollFXLayer({
  fxType,
  accentColor,
  secondaryColor,
  accentRgb,
  signalRef,
  isInView,
  reducedMotion,
}: ScrollFXLayerProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;

    if (reducedMotion || !isInView) {
      el.style.setProperty("--p", "0.55");
      el.style.setProperty("--v", "0");
      return;
    }

    let rafId = 0;
    let smoothP = signalRef.current.progress;
    let smoothV = 0;

    const tick = () => {
      const sig = signalRef.current;
      smoothP += (sig.progress - smoothP) * 0.18;
      smoothV += (sig.velocity - smoothV) * 0.2;
      sig.velocity *= 0.88;

      const peak = Math.sin(Math.min(1, Math.max(0, smoothP)) * Math.PI);
      const climax = Math.max(0, Math.min(1, (smoothP - 0.52) / 0.35));

      el.style.setProperty("--p", smoothP.toFixed(4));
      el.style.setProperty("--peak", peak.toFixed(4));
      el.style.setProperty("--climax", climax.toFixed(4));
      el.style.setProperty("--v", Math.min(1.5, smoothV).toFixed(4));

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [isInView, reducedMotion, signalRef]);

  if (!isInView && !reducedMotion) {
    return null;
  }

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[15] overflow-hidden select-none"
      style={
        {
          "--p": "0.5",
          "--peak": "0.85",
          "--climax": "0",
          "--v": "0",
          "--fx-accent": accentColor,
          "--fx-secondary": secondaryColor,
          "--fx-rgb": accentRgb,
        } as React.CSSProperties
      }
    >
      {fxType === "isagi" && <IsagiMetavisionFX color={accentColor} />}
      {fxType === "rin" && <RinDestroyerFX color={accentColor} />}
      {fxType === "shidou" && <ShidouBigBangFX color={accentColor} />}
      {fxType === "nagi" && <NagiPhantomFX color={accentColor} />}
      {fxType === "barou" && <BarouLightningFX color={accentColor} />}
      {fxType === "kaiser" && (
        <KaiserRoseGlassFX color={accentColor} secondary={secondaryColor} />
      )}
      {fxType === "bachira" && <BachiraMonsterFX color={accentColor} />}
      {fxType === "sae" && <SaeMaestroFX color={accentColor} />}
      {fxType === "chigiri" && <ChigiriPantherFX color={accentColor} />}
      {fxType === "aiku" && <AikuSerpentWallFX color={accentColor} />}
      {fxType === "kunigami" && (
        <KunigamiFurnaceFX color={accentColor} secondary={secondaryColor} />
      )}
      {fxType === "reo" && (
        <ReoChameleonFX color={accentColor} secondary={secondaryColor} />
      )}
    </div>
  );
}

/* 01. ISAGI — Interlocking cyan puzzle pieces drifting inward + scanning eye-reticle grid sweep */
function IsagiMetavisionFX({ color }: { color: string }) {
  const puzzlePath =
    "M12 0 H28 C28 6 36 6 36 0 H52 V16 C46 16 46 24 52 24 V40 H36 C36 34 28 34 28 40 H12 V24 C18 24 18 16 12 16 Z";
  const pieces = [
    { x: "8%", y: "14%", dx: -140, dy: -80, rot: -24, scale: 1.15 },
    { x: "84%", y: "12%", dx: 150, dy: -70, rot: 28, scale: 1.05 },
    { x: "4%", y: "72%", dx: -160, dy: 90, rot: 18, scale: 0.95 },
    { x: "88%", y: "76%", dx: 150, dy: 85, rot: -22, scale: 1.2 },
    { x: "48%", y: "8%", dx: 20, dy: -110, rot: 12, scale: 0.85 },
    { x: "52%", y: "86%", dx: -30, dy: 110, rot: -16, scale: 0.9 },
  ];

  return (
    <>
      {/* Scanning Metavision eye-reticle sweep line */}
      <div
        className="absolute inset-y-0 w-[2px]"
        style={{
          left: "calc(var(--p) * 100%)",
          background: `linear-gradient(180deg, transparent, ${color}, transparent)`,
          boxShadow: `0 0 24px ${color}`,
          opacity: "calc(0.22 + var(--peak) * 0.55)",
        }}
      />
      {/* Concentric tactical eye reticle */}
      <svg
        viewBox="0 0 200 200"
        className="absolute right-[6%] top-[10%] w-40 h-40 md:w-56 md:h-56"
        style={{
          opacity: "calc(0.14 + var(--peak) * 0.34)",
          transform: "rotate(calc(var(--p) * 95deg)) scale(calc(0.85 + var(--peak) * 0.2))",
        }}
        fill="none"
      >
        <circle cx="100" cy="100" r="88" stroke={color} strokeWidth="0.9" strokeDasharray="8 6" />
        <circle cx="100" cy="100" r="62" stroke={color} strokeWidth="1.2" strokeDasharray="18 8" />
        <circle cx="100" cy="100" r="34" stroke="#F5F5F5" strokeWidth="0.8" opacity="0.7" />
        <line x1="100" y1="4" x2="100" y2="38" stroke={color} strokeWidth="1.2" />
        <line x1="100" y1="162" x2="100" y2="196" stroke={color} strokeWidth="1.2" />
        <line x1="4" y1="100" x2="38" y2="100" stroke={color} strokeWidth="1.2" />
        <line x1="162" y1="100" x2="196" y2="100" stroke={color} strokeWidth="1.2" />
      </svg>

      {/* Floating cyan puzzle pieces snapping inward as scroll progresses */}
      {pieces.map((p, idx) => (
        <svg
          key={idx}
          viewBox="0 0 64 44"
          className="absolute w-14 h-10 md:w-20 md:h-14"
          style={{
            left: p.x,
            top: p.y,
            opacity: "calc(0.18 + var(--peak) * 0.65)",
            transform: `translate3d(calc((1 - var(--peak)) * ${p.dx}px), calc((1 - var(--peak)) * ${p.dy}px), 0) rotate(calc((1 - var(--peak)) * ${p.rot}deg)) scale(${p.scale})`,
            filter: `drop-shadow(0 0 10px ${color})`,
          }}
          fill="none"
        >
          <path
            d={puzzlePath}
            stroke={color}
            strokeWidth="1.6"
            fill="rgba(0, 209, 255, 0.08)"
          />
        </svg>
      ))}
    </>
  );
}

/* 02. RIN — Cracked monochrome puppet strings snapping into swirling teal vortex streaks */
function RinDestroyerFX({ color }: { color: string }) {
  return (
    <svg
      viewBox="0 0 1440 800"
      preserveAspectRatio="none"
      className="w-full h-full"
      fill="none"
    >
      {/* Taut puppet strings from top that snap apart as --p rises */}
      {[210, 460, 720, 990, 1220].map((x, idx) => (
        <g
          key={x}
          style={{
            opacity: "calc(max(0, 0.55 - var(--climax) * 0.85))",
          }}
        >
          <line
            x1={x}
            y1="0"
            x2={x + (idx % 2 === 0 ? -24 : 24)}
            y2="340"
            stroke="#F5F5F5"
            strokeWidth="1.2"
            strokeDasharray="160 12"
            style={{
              transform: `translateY(calc(var(--climax) * -140px))`,
            }}
          />
          <line
            x1={x + (idx % 2 === 0 ? -18 : 18)}
            y1="420"
            x2={x}
            y2="800"
            stroke="#F5F5F5"
            strokeWidth="1"
            strokeDasharray="10 8"
            style={{
              transform: `translateY(calc(var(--climax) * 160px))`,
            }}
          />
        </g>
      ))}

      {/* Swirling teal destroyer vortex arcs emerging as strings break */}
      <g
        style={{
          opacity: "calc(0.2 + var(--peak) * 0.55)",
          transformOrigin: "720px 400px",
          transform: "rotate(calc(var(--p) * -42deg)) scale(calc(0.92 + var(--peak) * 0.14))",
        }}
      >
        <path
          d="M120 680 C340 520, 480 180, 780 120 C1060 60, 1260 220, 1380 420"
          stroke={color}
          strokeWidth="2.4"
          strokeDasharray="340 48"
          strokeDashoffset="calc((1 - var(--p)) * 420)"
          style={{ filter: `drop-shadow(0 0 12px ${color})` }}
        />
        <path
          d="M80 200 C380 110, 620 640, 1020 660 C1210 670, 1340 540, 1420 340"
          stroke={color}
          strokeWidth="1.8"
          strokeDasharray="240 60"
          strokeDashoffset="calc(var(--p) * -360)"
          opacity="0.75"
        />
      </g>
    </svg>
  );
}

/* 03. SHIDOU — Explosive crimson wing-shaped speed lines bursting outward from center */
function ShidouBigBangFX({ color }: { color: string }) {
  const rays = Array.from({ length: 18 }, (_, i) => {
    const spread = -58 + (i / 17) * 116;
    const rad = (spread * Math.PI) / 180;
    const len = i % 2 === 0 ? 720 : 560;
    return {
      lx2: 720 - Math.cos(rad) * len,
      ly2: 400 + Math.sin(rad) * len * 0.85,
      rx2: 720 + Math.cos(rad) * len,
      ry2: 400 + Math.sin(rad) * len * 0.85,
      bold: i % 3 === 0,
    };
  });

  return (
    <svg
      viewBox="0 0 1440 800"
      preserveAspectRatio="none"
      className="w-full h-full"
      fill="none"
      style={{
        opacity: "calc(0.12 + var(--peak) * 0.65)",
        transformOrigin: "center",
        transform: "scale(calc(0.76 + var(--peak) * 0.34))",
      }}
    >
      {rays.map((r, i) => (
        <g key={i}>
          <line
            x1="670"
            y1="400"
            x2={r.lx2}
            y2={r.ly2}
            stroke={r.bold ? color : "#F5F5F5"}
            strokeWidth={r.bold ? "2.6" : "1.1"}
            strokeOpacity={r.bold ? "0.78" : "0.22"}
          />
          <line
            x1="770"
            y1="400"
            x2={r.rx2}
            y2={r.ry2}
            stroke={r.bold ? color : "#F5F5F5"}
            strokeWidth={r.bold ? "2.6" : "1.1"}
            strokeOpacity={r.bold ? "0.78" : "0.22"}
          />
        </g>
      ))}
    </svg>
  );
}

/* 04. NAGI — Zero-gravity floating icy particles & phantom skull/smoke silhouette freezing on scroll pause */
function NagiPhantomFX({ color }: { color: string }) {
  const orbs = [
    { left: "12%", top: "24%", size: 10, shift: -45 },
    { left: "26%", top: "74%", size: 7, shift: 35 },
    { left: "78%", top: "18%", size: 12, shift: -55 },
    { left: "89%", top: "64%", size: 8, shift: 40 },
    { left: "44%", top: "14%", size: 6, shift: -30 },
    { left: "60%", top: "84%", size: 9, shift: 50 },
  ];

  return (
    <>
      {/* Spectral phantom skull/smoke silhouette that locks crisp & freezes when scroll velocity drops */}
      <svg
        viewBox="0 0 240 240"
        className="absolute left-[4%] bottom-[8%] w-48 h-48 md:w-64 md:h-64"
        fill="none"
        style={{
          opacity: "calc(0.14 + var(--peak) * 0.28)",
          transform: "translate3d(0, calc((0.5 - var(--p)) * 36px), 0) scale(calc(0.95 + var(--v) * 0.08))",
          filter: `drop-shadow(0 0 18px ${color})`,
        }}
      >
        <path
          d="M120 34 C74 34 46 66 46 108 C46 138 62 158 76 168 L76 196 L96 196 L96 180 L110 180 L110 198 L130 198 L130 180 L144 180 L144 196 L164 196 L164 168 C178 158 194 138 194 108 C194 66 166 34 120 34 Z"
          stroke={color}
          strokeWidth="1.5"
          strokeDasharray="8 5"
          fill="rgba(168, 216, 255, 0.04)"
        />
        <ellipse cx="92" cy="112" rx="16" ry="13" stroke={color} strokeWidth="1.6" />
        <ellipse cx="148" cy="112" rx="16" ry="13" stroke={color} strokeWidth="1.6" />
        <polygon points="120,128 112,148 128,148" stroke={color} strokeWidth="1.2" />
      </svg>

      {orbs.map((o, i) => (
        <div
          key={i}
          className="absolute rounded-full"
          style={{
            left: o.left,
            top: o.top,
            width: o.size,
            height: o.size,
            backgroundColor: color,
            boxShadow: `0 0 18px ${color}`,
            opacity: "calc(0.28 + var(--peak) * 0.52)",
            transform: `translate3d(0, calc(var(--p) * ${o.shift}px), 0)`,
          }}
        />
      ))}
    </>
  );
}

/* 05. BAROU — Jagged dark-violet lightning arcs crackling across panel borders on scroll velocity */
function BarouLightningFX({ color }: { color: string }) {
  return (
    <svg
      viewBox="0 0 1440 800"
      preserveAspectRatio="none"
      className="w-full h-full"
      fill="none"
      style={{
        opacity: "calc(0.22 + var(--peak) * 0.35 + var(--v) * 0.45)",
      }}
    >
      <polyline
        points="40,120 145,165 110,235 240,295 190,360 320,425"
        stroke={color}
        strokeWidth="2.8"
        style={{
          filter: `drop-shadow(0 0 14px ${color})`,
          strokeDasharray: "640",
          strokeDashoffset: "calc((1 - var(--peak)) * 420)",
        }}
      />
      <polyline
        points="1400,90 1270,175 1315,240 1190,330 1245,410 1110,515"
        stroke={color}
        strokeWidth="3"
        style={{
          filter: `drop-shadow(0 0 16px ${color})`,
          strokeDasharray: "720",
          strokeDashoffset: "calc((1 - var(--peak)) * 480)",
        }}
      />
      <polyline
        points="540,760 660,705 710,735 845,675 910,710 1040,660"
        stroke="#F5F5F5"
        strokeWidth="1.6"
        opacity="0.65"
        style={{
          transform: "translateY(calc(var(--v) * -10px))",
        }}
      />
    </svg>
  );
}

/* 06. KAISER — Blue-rose thorns creeping along frame edges before shattering into glass shards */
function KaiserRoseGlassFX({
  color,
  secondary,
}: {
  color: string;
  secondary: string;
}) {
  const shards = [
    { x: "18%", y: "22%", tx: -120, ty: -90, rot: -45, pts: "0,18 28,0 44,24 14,34" },
    { x: "78%", y: "18%", tx: 140, ty: -80, rot: 52, pts: "6,0 42,10 30,36 0,22" },
    { x: "84%", y: "72%", tx: 130, ty: 100, rot: -65, pts: "0,10 34,0 46,28 16,32" },
    { x: "14%", y: "78%", tx: -130, ty: 95, rot: 38, pts: "8,0 38,16 24,38 0,24" },
    { x: "52%", y: "14%", tx: 30, ty: -120, rot: 25, pts: "0,16 22,0 40,20 18,30" },
  ];

  return (
    <>
      {/* Creeping blue-rose thorn vines drawing along top/bottom frame edges */}
      <svg
        viewBox="0 0 1440 800"
        preserveAspectRatio="none"
        className="w-full h-full"
        fill="none"
      >
        <path
          d="M0 95 Q180 40 360 110 T720 85 T1080 120 T1440 75"
          stroke={color}
          strokeWidth="2.4"
          strokeDasharray="1650"
          strokeDashoffset="calc((1 - var(--p)) * 1400)"
          style={{
            opacity: "calc(0.28 + var(--peak) * 0.55)",
            filter: `drop-shadow(0 0 12px ${color})`,
          }}
        />
        <path
          d="M1440 725 Q1220 770 1010 700 T640 735 T280 695 T0 740"
          stroke={color}
          strokeWidth="2.2"
          strokeDasharray="1650"
          strokeDashoffset="calc((1 - var(--p)) * 1500)"
          style={{
            opacity: "calc(0.28 + var(--peak) * 0.55)",
            filter: `drop-shadow(0 0 10px ${secondary})`,
          }}
        />
      </svg>

      {/* Glass shards exploding outward at scroll climax */}
      {shards.map((s, idx) => (
        <svg
          key={idx}
          viewBox="0 0 48 40"
          className="absolute w-12 h-10 md:w-16 md:h-14"
          style={{
            left: s.x,
            top: s.y,
            opacity: "calc(var(--climax) * 0.85)",
            transform: `translate3d(calc(var(--climax) * ${s.tx}px), calc(var(--climax) * ${s.ty}px), 0) rotate(calc(var(--climax) * ${s.rot}deg))`,
            filter: `drop-shadow(0 0 10px ${color})`,
          }}
          fill="none"
        >
          <polygon
            points={s.pts}
            stroke={idx % 2 === 0 ? color : secondary}
            strokeWidth="1.6"
            fill="rgba(41, 121, 255, 0.14)"
          />
        </svg>
      ))}
    </>
  );
}

/* 07. BACHIRA — Chaotic sketchy black-and-yellow ink tendrils curling around the panel frame */
function BachiraMonsterFX({ color }: { color: string }) {
  return (
    <svg
      viewBox="0 0 1440 800"
      preserveAspectRatio="none"
      className="w-full h-full"
      fill="none"
      style={{ opacity: "calc(0.22 + var(--peak) * 0.62)" }}
    >
      <path
        d="M-20 650 C140 540, 80 340, 260 280 C410 230, 320 110, 490 95"
        stroke={color}
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeDasharray="1100"
        strokeDashoffset="calc((1 - var(--p)) * 900)"
        style={{ filter: `drop-shadow(0 0 12px ${color})` }}
      />
      <path
        d="M1460 150 C1280 260, 1340 460, 1140 530 C980 585, 1110 710, 920 735"
        stroke={color}
        strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray="1100"
        strokeDashoffset="calc((1 - var(--p)) * 950)"
        style={{ filter: `drop-shadow(0 0 12px ${color})` }}
      />
      <path
        d="M40 720 C210 610, 180 420, 340 360"
        stroke="#F5F5F5"
        strokeWidth="1.4"
        strokeDasharray="14 8"
        opacity="0.55"
      />
    </svg>
  );
}

/* 08. SAE — Precision geometric pass-trajectory vectors & golden-ratio arcs drawing themselves */
function SaeMaestroFX({ color }: { color: string }) {
  return (
    <svg
      viewBox="0 0 1440 800"
      preserveAspectRatio="none"
      className="w-full h-full"
      fill="none"
      style={{ opacity: "calc(0.2 + var(--peak) * 0.62)" }}
    >
      {/* Golden-ratio geometric pass parabola */}
      <path
        d="M80 710 Q560 40 1340 210"
        stroke={color}
        strokeWidth="2.2"
        strokeDasharray="1650"
        strokeDashoffset="calc((1 - var(--p)) * 1550)"
        style={{ filter: `drop-shadow(0 0 12px ${color})` }}
      />
      <path
        d="M160 740 Q680 180 1320 340"
        stroke="#F5F5F5"
        strokeWidth="1"
        strokeDasharray="8 8"
        strokeDashoffset="calc((1 - var(--p)) * 900)"
        opacity="0.45"
      />
      {/* Golden-ratio concentric Fibonacci guide circles */}
      <circle
        cx="1180"
        cy="230"
        r="110"
        stroke={color}
        strokeWidth="1"
        strokeDasharray="690"
        strokeDashoffset="calc((1 - var(--p)) * 690)"
        opacity="0.65"
      />
      <circle
        cx="1180"
        cy="230"
        r="68"
        stroke="#F5F5F5"
        strokeWidth="0.9"
        strokeDasharray="430"
        strokeDashoffset="calc((1 - var(--p)) * 430)"
        opacity="0.45"
      />
      <circle cx="1180" cy="230" r="5" fill={color} />
    </svg>
  );
}

/* 09. CHIGIRI — High-velocity horizontal crimson motion-blur streaks stretching with scroll speed */
function ChigiriPantherFX({ color }: { color: string }) {
  const streaks = [
    { top: "14%", width: "36%", left: "5%", speed: 1.2 },
    { top: "28%", width: "48%", left: "48%", speed: 1.6 },
    { top: "52%", width: "42%", left: "12%", speed: 1.4 },
    { top: "71%", width: "54%", left: "38%", speed: 1.8 },
    { top: "86%", width: "34%", left: "8%", speed: 1.1 },
  ];

  return (
    <>
      {streaks.map((s, idx) => (
        <div
          key={idx}
          className="absolute h-[2px]"
          style={{
            top: s.top,
            left: s.left,
            width: s.width,
            background: `linear-gradient(90deg, transparent, ${color}, #F5F5F5, transparent)`,
            boxShadow: `0 0 14px ${color}`,
            opacity: "calc(0.2 + var(--peak) * 0.35 + var(--v) * 0.45)",
            transform: `translate3d(calc((var(--p) - 0.5) * ${idx % 2 === 0 ? 220 : -220}px), 0, 0) scaleX(calc(0.75 + var(--v) * ${s.speed}))`,
          }}
        />
      ))}
    </>
  );
}

/* 10. AIKU — Emerald digital lock-on brackets & serpent-scale hex grid snapping shut */
function AikuSerpentWallFX({ color }: { color: string }) {
  return (
    <>
      {/* Serpent-scale hexagonal defensive grid pattern */}
      <svg
        viewBox="0 0 1440 800"
        preserveAspectRatio="none"
        className="w-full h-full"
        fill="none"
        style={{ opacity: "calc(0.14 + var(--peak) * 0.4)" }}
      >
        <defs>
          <pattern
            id="aiku-serpent-hex"
            width="56"
            height="48"
            patternUnits="userSpaceOnUse"
          >
            <polygon
              points="28,2 54,14 54,34 28,46 2,34 2,14"
              stroke={color}
              strokeWidth="0.8"
              strokeOpacity="0.35"
              fill="none"
            />
          </pattern>
        </defs>
        <rect width="1440" height="800" fill="url(#aiku-serpent-hex)" />
      </svg>

      {/* Four emerald digital lock-on brackets clamping inward toward the panel */}
      {[
        { pos: "top-16 left-8", border: "border-t-2 border-l-2", tx: 48, ty: 32 },
        { pos: "top-16 right-8", border: "border-t-2 border-r-2", tx: -48, ty: 32 },
        { pos: "bottom-12 left-8", border: "border-b-2 border-l-2", tx: 48, ty: -32 },
        { pos: "bottom-12 right-8", border: "border-b-2 border-r-2", tx: -48, ty: -32 },
      ].map((b, idx) => (
        <div
          key={idx}
          className={`absolute ${b.pos} w-14 h-14 md:w-20 md:h-20 ${b.border}`}
          style={{
            borderColor: color,
            boxShadow: `0 0 16px rgba(16, 185, 129, 0.35)`,
            opacity: "calc(0.25 + var(--peak) * 0.7)",
            transform: `translate3d(calc(var(--peak) * ${b.tx}px), calc(var(--peak) * ${b.ty}px), 0)`,
          }}
        />
      ))}
    </>
  );
}

/* 11. KUNIGAMI — Heavy crimson-orange shockwave rings & rising furnace embers surging at peak scrub */
function KunigamiFurnaceFX({
  color,
  secondary,
}: {
  color: string;
  secondary: string;
}) {
  const embers = [
    { left: "10%", bottom: "6%", size: 8, rise: -210, drift: 26 },
    { left: "22%", bottom: "12%", size: 5, rise: -260, drift: -18 },
    { left: "38%", bottom: "4%", size: 7, rise: -185, drift: 32 },
    { left: "64%", bottom: "8%", size: 9, rise: -240, drift: -28 },
    { left: "78%", bottom: "14%", size: 6, rise: -280, drift: 22 },
    { left: "90%", bottom: "10%", size: 10, rise: -200, drift: -24 },
  ];

  return (
    <>
      {/* Expanding heavy crimson-orange shockwave rings */}
      <svg
        viewBox="0 0 1440 800"
        preserveAspectRatio="none"
        className="w-full h-full"
        fill="none"
      >
        <circle
          cx="720"
          cy="400"
          r="260"
          stroke={color}
          strokeWidth="3.2"
          style={{
            transformOrigin: "720px 400px",
            opacity: "calc(0.16 + var(--peak) * 0.56)",
            transform: "scale(calc(0.55 + var(--peak) * 0.85))",
            filter: `drop-shadow(0 0 18px ${color})`,
          }}
        />
        <circle
          cx="720"
          cy="400"
          r="390"
          stroke={secondary}
          strokeWidth="2"
          strokeDasharray="36 16"
          style={{
            transformOrigin: "720px 400px",
            opacity: "calc(0.12 + var(--peak) * 0.44)",
            transform: "scale(calc(0.42 + var(--peak) * 0.92)) rotate(calc(var(--p) * 35deg))",
          }}
        />
      </svg>

      {/* Rising furnace embers surging upward with scroll progress */}
      {embers.map((e, idx) => (
        <div
          key={idx}
          className="absolute"
          style={{
            left: e.left,
            bottom: e.bottom,
            width: e.size,
            height: e.size * 1.8,
            background: `linear-gradient(180deg, #FFF3E0, ${color}, ${secondary})`,
            boxShadow: `0 0 16px ${color}`,
            clipPath: "polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)",
            opacity: "calc(0.2 + var(--peak) * 0.72)",
            transform: `translate3d(calc(var(--p) * ${e.drift}px), calc(var(--p) * ${e.rise}px), 0) scale(calc(0.8 + var(--v) * 0.45))`,
          }}
        />
      ))}
    </>
  );
}

/* 12. REO — Prismatic double-exposure ghost silhouettes & shifting wireframe scanlines */
function ReoChameleonFX({
  color,
  secondary,
}: {
  color: string;
  secondary: string;
}) {
  return (
    <>
      {/* Shifting amethyst wireframe scanlines sweeping vertically across frame */}
      <div
        className="absolute inset-x-0 h-24"
        style={{
          top: "calc(var(--p) * 84%)",
          backgroundImage: `repeating-linear-gradient(0deg, rgba(192, 132, 252, 0.24) 0px, rgba(192, 132, 252, 0.24) 1px, transparent 1px, transparent 6px)`,
          opacity: "calc(0.22 + var(--peak) * 0.55)",
        }}
      />

      {/* Prismatic double-exposure ghost frames morphing around the panel border */}
      <svg
        viewBox="0 0 1440 800"
        preserveAspectRatio="none"
        className="w-full h-full"
        fill="none"
      >
        <polygon
          points="140,120 1300,100 1270,690 110,710"
          stroke={color}
          strokeWidth="1.8"
          strokeDasharray="18 10"
          style={{
            opacity: "calc(0.18 + var(--peak) * 0.48)",
            transform: "translate3d(calc((var(--p) - 0.5) * 44px), calc((0.5 - var(--p)) * 18px), 0)",
            filter: `drop-shadow(0 0 12px ${color})`,
          }}
        />
        <polygon
          points="160,135 1315,115 1285,705 130,725"
          stroke="#00D1FF"
          strokeWidth="1.2"
          strokeDasharray="10 14"
          style={{
            opacity: "calc(0.14 + var(--peak) * 0.36)",
            transform: "translate3d(calc((0.5 - var(--p)) * 52px), calc((var(--p) - 0.5) * 16px), 0)",
          }}
        />
        <polygon
          points="125,105 1285,88 1255,675 95,695"
          stroke={secondary}
          strokeWidth="1.4"
          style={{
            opacity: "calc(0.14 + var(--peak) * 0.42)",
            transform: "translate3d(calc((var(--p) - 0.5) * -32px), 0, 0)",
          }}
        />
      </svg>
    </>
  );
}
