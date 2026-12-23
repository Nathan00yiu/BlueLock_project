"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { PeakMoment } from "@/data/moments";
import ProceduralPanelFallback from "@/components/ProceduralPanelFallback";
import ScrollFXLayer, { type ScrollFxSignal } from "@/components/ScrollFXLayer";

gsap.registerPlugin(ScrollTrigger);

interface MomentSceneProps {
  moment: PeakMoment;
  index: number;
  totalCount: number;
  reducedMotion: boolean;
  isTouchDevice: boolean;
  onActivate: (moment: PeakMoment) => void;
  registerScrollTarget: (id: string, getTargetY: () => number) => void;
}

export default function MomentScene({
  moment,
  index,
  totalCount,
  reducedMotion,
  isTouchDevice,
  onActivate,
  registerScrollTarget,
}: MomentSceneProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const sliceWrapRef = useRef<HTMLDivElement | null>(null);
  const panelFrameRef = useRef<HTMLDivElement | null>(null);
  const tiltWrapRef = useRef<HTMLDivElement | null>(null);
  const panelImageRef = useRef<HTMLDivElement | null>(null);
  const impactTextRef = useRef<HTMLDivElement | null>(null);
  const metaRef = useRef<HTMLDivElement | null>(null);
  const maskHostRef = useRef<HTMLDivElement | null>(null);

  const [imgStage, setImgStage] = useState<"edited" | "original" | "fallback">("edited");
  const [showRawOriginal, setShowRawOriginal] = useState(false);
  const [slashTick, setSlashTick] = useState(0);
  const [shakeTick, setShakeTick] = useState(0);
  const [punchTick, setPunchTick] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isInView, setIsInView] = useState(index === 0);

  const fxSignalRef = useRef<ScrollFxSignal>({
    progress: 0.5,
    velocity: 0,
    active: index === 0,
  });

  // Smooth rAF-damped 3D pointer tilt state (rotateX / rotateY ±5deg + specular glare)
  const tiltStateRef = useRef({
    targetRx: 0,
    targetRy: 0,
    currentRx: 0,
    currentRy: 0,
    glareX: 50,
    glareY: 50,
    rafId: 0,
  });

  useEffect(() => {
    const tiltRef = tiltStateRef.current;
    return () => {
      if (tiltRef.rafId) window.cancelAnimationFrame(tiltRef.rafId);
    };
  }, []);

  const ensureTiltLoop = () => {
    const state = tiltStateRef.current;
    if (state.rafId) return;

    const step = () => {
      state.currentRx += (state.targetRx - state.currentRx) * 0.14;
      state.currentRy += (state.targetRy - state.currentRy) * 0.14;

      if (tiltWrapRef.current) {
        tiltWrapRef.current.style.transform = `perspective(1100px) rotateX(${state.currentRx.toFixed(
          2
        )}deg) rotateY(${state.currentRy.toFixed(2)}deg)`;
      }

      const settled =
        Math.abs(state.targetRx - state.currentRx) < 0.03 &&
        Math.abs(state.targetRy - state.currentRy) < 0.03 &&
        Math.abs(state.targetRx) < 0.01 &&
        Math.abs(state.targetRy) < 0.01;

      if (settled) {
        if (tiltWrapRef.current) {
          tiltWrapRef.current.style.transform = "perspective(1100px) rotateX(0deg) rotateY(0deg)";
        }
        state.rafId = 0;
        return;
      }

      state.rafId = window.requestAnimationFrame(step);
    };

    state.rafId = window.requestAnimationFrame(step);
  };

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    let stInstance: ScrollTrigger | null = null;
    const mm = gsap.matchMedia();

    const ctx = gsap.context(() => {
      if (reducedMotion) {
        stInstance = ScrollTrigger.create({
          trigger: section,
          start: "top 55%",
          end: "bottom 45%",
          onToggle: (self) => {
            fxSignalRef.current.active = self.isActive;
            setIsInView(self.isActive);
          },
          onEnter: () => onActivate(moment),
          onEnterBack: () => onActivate(moment),
        });
        return;
      }

      const isLeft = moment.panelSkew === "left";

      // Desktop (>= 1024px): full pinned GSAP ScrollTrigger sequence
      mm.add("(min-width: 1024px)", () => {
        if (sliceWrapRef.current) {
          gsap.set(sliceWrapRef.current, {
            clipPath: isLeft
              ? "polygon(0% 10%, 100% 0%, 100% 90%, 0% 100%)"
              : "polygon(0% 0%, 100% 10%, 100% 100%, 0% 90%)",
          });
        }

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: "+=135%",
            pin: true,
            scrub: 0.8,
            anticipatePin: 1,
            onToggle: (self) => {
              fxSignalRef.current.active = self.isActive;
              setIsInView(self.isActive);
            },
            onUpdate: (self) => {
              fxSignalRef.current.progress = self.progress;
              fxSignalRef.current.velocity = Math.min(
                1.5,
                Math.abs(self.getVelocity()) / 1600
              );
            },
            onEnter: () => {
              onActivate(moment);
              setShakeTick((n) => n + 1);
              setPunchTick((n) => n + 1);
            },
            onEnterBack: () => {
              onActivate(moment);
            },
          },
        });

        stInstance = tl.scrollTrigger ?? null;

        // 1. Diagonal clip-path slice widens cleanly into full frame
        if (sliceWrapRef.current) {
          tl.to(
            sliceWrapRef.current,
            {
              clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)",
              duration: 0.35,
              ease: "power3.out",
            },
            0
          );
        }

        // 2. Angled manga panel frame entrance
        if (panelFrameRef.current) {
          tl.fromTo(
            panelFrameRef.current,
            {
              y: 68,
              scale: 0.93,
              opacity: 0.2,
              rotateZ: isLeft ? -1.4 : 1.4,
            },
            {
              y: 0,
              scale: 1,
              opacity: 1,
              rotateZ: 0,
              duration: 0.4,
              ease: "power4.out",
            },
            0.02
          );
        }

        // 3. Scroll-driven Ken Burns dynamic zoom (1.0 -> 1.08) + directional pan toward focal action
        if (panelImageRef.current) {
          tl.fromTo(
            panelImageRef.current,
            {
              scale: 1.0,
              xPercent: -moment.panTarget.x * 0.5,
              yPercent: -moment.panTarget.y * 0.5,
            },
            {
              scale: 1.08,
              xPercent: moment.panTarget.x,
              yPercent: moment.panTarget.y,
              duration: 1.0,
              ease: "none",
            },
            0
          );
        }

        // 4. Sharp power4.out impact typography slam
        if (impactTextRef.current) {
          tl.fromTo(
            impactTextRef.current,
            {
              x: isLeft ? -80 : 80,
              scale: 1.24,
              opacity: 0,
              skewX: isLeft ? -10 : 10,
            },
            {
              x: 0,
              scale: 1,
              opacity: 1,
              skewX: 0,
              duration: 0.36,
              ease: "power4.out",
            },
            0.1
          );
        }

        // 5. Monospace tactical metadata crisp slide-up
        if (metaRef.current) {
          tl.fromTo(
            metaRef.current,
            { y: 32, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.32, ease: "power4.out" },
            0.18
          );
        }

        // 6. Subtle diagonal exit slice on final scrub tail
        if (sliceWrapRef.current) {
          tl.to(
            sliceWrapRef.current,
            {
              clipPath: isLeft
                ? "polygon(0% 0%, 100% 7%, 100% 100%, 0% 93%)"
                : "polygon(0% 7%, 100% 0%, 100% 93%, 0% 100%)",
              duration: 0.22,
              ease: "power2.in",
            },
            0.8
          );
        }
      });

      // Tablet & Mobile (< 1024px): smooth non-pinned scroll entrance
      mm.add("(max-width: 1023px)", () => {
        stInstance = ScrollTrigger.create({
          trigger: section,
          start: "top 65%",
          end: "bottom 35%",
          onToggle: (self) => {
            fxSignalRef.current.active = self.isActive;
            setIsInView(self.isActive);
          },
          onUpdate: (self) => {
            fxSignalRef.current.progress = self.progress;
            fxSignalRef.current.velocity = Math.min(
              1.5,
              Math.abs(self.getVelocity()) / 1600
            );
          },
          onEnter: () => {
            onActivate(moment);
            setShakeTick((n) => n + 1);
            setPunchTick((n) => n + 1);
          },
          onEnterBack: () => {
            onActivate(moment);
          },
        });

        if (panelFrameRef.current) {
          gsap.fromTo(
            panelFrameRef.current,
            { y: 36, opacity: 0.35, scale: 0.96 },
            {
              y: 0,
              opacity: 1,
              scale: 1,
              duration: 0.65,
              ease: "power4.out",
              scrollTrigger: {
                trigger: section,
                start: "top 75%",
                toggleActions: "play none none reverse",
              },
            }
          );
        }

        if (impactTextRef.current) {
          gsap.fromTo(
            impactTextRef.current,
            { x: isLeft ? -36 : 36, opacity: 0 },
            {
              x: 0,
              opacity: 1,
              duration: 0.55,
              ease: "power4.out",
              scrollTrigger: {
                trigger: section,
                start: "top 78%",
                toggleActions: "play none none reverse",
              },
            }
          );
        }
      });
    }, section);

    registerScrollTarget(moment.id, () => {
      if (stInstance && !reducedMotion && window.innerWidth >= 1024) {
        const span = stInstance.end - stInstance.start;
        return stInstance.start + span * 0.38;
      }
      return section.getBoundingClientRect().top + window.scrollY;
    });

    return () => {
      mm.revert();
      ctx.revert();
    };
  }, [moment, reducedMotion, onActivate, registerScrollTarget]);

  const handlePanelPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isTouchDevice || reducedMotion || e.pointerType === "touch") return;
    const host = maskHostRef.current;
    if (!host) return;
    const rect = host.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const nx = x / Math.max(1, rect.width);
    const ny = y / Math.max(1, rect.height);

    host.style.setProperty("--mx", `${x}px`);
    host.style.setProperty("--my", `${y}px`);
    host.style.setProperty("--gx", `${(nx * 100).toFixed(1)}%`);
    host.style.setProperty("--gy", `${(ny * 100).toFixed(1)}%`);

    // Smooth damped 3D tilt (±5.5deg)
    const tilt = tiltStateRef.current;
    tilt.targetRx = (0.5 - ny) * 10.5;
    tilt.targetRy = (nx - 0.5) * 11.0;
    ensureTiltLoop();

    if (!isHovered) setIsHovered(true);
  };

  const handlePanelPointerLeave = () => {
    setIsHovered(false);
    const tilt = tiltStateRef.current;
    tilt.targetRx = 0;
    tilt.targetRy = 0;
    ensureTiltLoop();
  };

  const handleToggleRaw = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    setShowRawOriginal((prev) => !prev);
    if (!reducedMotion) {
      setSlashTick((n) => n + 1);
    }
  };

  const isLeft = moment.panelSkew === "left";
  const showingRaw = showRawOriginal || imgStage === "original";

  return (
    <section
      ref={sectionRef}
      id={moment.id}
      aria-label={`${moment.character} — ${moment.title}`}
      className="relative z-10 min-h-screen w-full flex items-center justify-center overflow-hidden border-t border-manga-white/10 bg-pitch/55"
    >
      {/* Diagonal slice wrapper */}
      <div
        ref={sliceWrapRef}
        className="relative w-full min-h-screen flex items-center py-20 md:py-24 px-5 md:px-10"
      >
        {/* Subtle section-tinted kinetic speed-lines backdrop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage: `repeating-linear-gradient(${
              isLeft ? "-14deg" : "14deg"
            }, transparent 0px, transparent 22px, rgba(${moment.accentRgb}, 0.14) 22px, rgba(${
              moment.accentRgb
            }, 0.14) 23px)`,
          }}
        />

        {/* Per-character Blue Lock scroll FX overlay (animates only while active/in-view) */}
        <ScrollFXLayer
          fxType={moment.fxType}
          accentColor={moment.accentColor}
          secondaryColor={moment.secondaryColor}
          accentRgb={moment.accentRgb}
          signalRef={fxSignalRef}
          isInView={isInView}
          reducedMotion={reducedMotion}
        />

        <div className="relative z-20 max-w-[1380px] w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-center">
          {/* Editorial Info + Impact Typography Column */}
          <div
            className={`lg:col-span-5 flex flex-col justify-center ${
              isLeft ? "lg:order-1" : "lg:order-2"
            }`}
          >
            {/* Top metadata tag line */}
            <div className="flex flex-wrap items-center gap-2.5 font-mono text-[10px] md:text-[11px] tracking-[0.22em] uppercase text-manga-white/60 mb-3">
              <span
                className="px-2.5 py-0.5 font-bold text-pitch manga-cut-badge"
                style={{ backgroundColor: moment.accentColor }}
              >
                MOMENT {moment.index}
              </span>
              <span>{moment.arc}</span>
              <span className="text-manga-white/30">{"//"}</span>
              <span className="text-manga-white/80">{moment.jerseyNumber}</span>
            </div>

            {/* Impact Word Slam + Micro-Shake */}
            <div ref={impactTextRef} className="relative">
              <div
                key={shakeTick}
                className={shakeTick > 0 && !reducedMotion ? "animate-impact-shake" : ""}
              >
                <p
                  className="font-mono text-xs tracking-[0.28em] uppercase mb-1 font-semibold"
                  style={{ color: moment.accentColor }}
                >
                  {moment.subImpactWord}
                </p>
                <h2
                  className="font-impact text-[15vw] sm:text-[10.5vw] lg:text-[6.2rem] xl:text-[7rem] font-black uppercase text-manga-white tracking-[-0.03em]"
                  style={{
                    textShadow: `0 0 36px rgba(${moment.accentRgb}, 0.34)`,
                  }}
                >
                  {moment.impactWord}
                </h2>
              </div>
            </div>

            {/* Character identity & chapter metadata */}
            <div ref={metaRef} className="mt-4 space-y-5">
              <div className="flex items-baseline justify-between gap-4 border-b border-manga-white/15 pb-3">
                <div>
                  <h3 className="font-impact text-3xl md:text-4xl font-extrabold tracking-wide uppercase text-manga-white">
                    {moment.character}
                  </h3>
                  <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-manga-white/55 mt-0.5">
                    {moment.title}
                  </p>
                </div>
                <div className="text-right">
                  <span className="block font-mono text-xs text-manga-white/40 tracking-widest">
                    {moment.japaneseName}
                  </span>
                  <span
                    className="block font-mono text-[10px] tracking-[0.22em] uppercase mt-0.5"
                    style={{ color: moment.accentColor }}
                  >
                    {moment.epithet}
                  </span>
                </div>
              </div>

              {/* Monospace editorial quote */}
              <blockquote
                className="border-l-2 pl-4 font-mono text-xs md:text-[13px] leading-relaxed text-manga-white/85"
                style={{ borderColor: moment.accentColor }}
              >
                &ldquo;{moment.quote}&rdquo;
              </blockquote>

              <p className="font-mono text-[11px] md:text-xs leading-relaxed text-manga-white/55">
                {moment.tacticalNote}
              </p>

              {/* Ego Rating Bar + Tactical Stats Grid */}
              <div className="pt-2 space-y-3">
                <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.22em] uppercase">
                  <span className="text-manga-white/55">{moment.chapterTag}</span>
                  <span style={{ color: moment.accentColor }} className="font-bold">
                    EGO RATING // {moment.egoRating}
                  </span>
                </div>
                <div className="h-[3px] w-full bg-manga-white/10 overflow-hidden">
                  <div
                    className="h-full transition-all duration-700"
                    style={{
                      width: `${moment.egoRating}%`,
                      backgroundColor: moment.accentColor,
                      boxShadow: `0 0 12px ${moment.accentColor}`,
                    }}
                  />
                </div>

                <div className="grid grid-cols-3 gap-2 pt-1">
                  {moment.stats.map((stat) => (
                    <div
                      key={stat.label}
                      className="border border-manga-white/12 bg-pitch/80 px-2.5 py-2"
                    >
                      <span className="block font-mono text-[9px] tracking-[0.2em] uppercase text-manga-white/45">
                        {stat.label}
                      </span>
                      <span className="block font-mono text-[11px] md:text-xs font-semibold text-manga-white mt-0.5">
                        {stat.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Angled Manga Panel Artwork + 3D Tilt + Ken Burns + Breathing Aura + Slash Wipe */}
          <div className={`lg:col-span-7 ${isLeft ? "lg:order-2" : "lg:order-1"}`}>
            <div ref={panelFrameRef} className="relative group">
              {/* 3D Perspective Tilt Wrapper */}
              <div
                ref={tiltWrapRef}
                className="relative will-change-transform"
                style={{ transformStyle: "preserve-3d" }}
              >
                {/* Outer comic-panel accent shadow offset */}
                <div
                  aria-hidden="true"
                  className={`absolute -inset-1.5 opacity-60 pointer-events-none ${
                    isLeft ? "manga-clip-left" : "manga-clip-right"
                  }`}
                  style={{
                    background: `linear-gradient(135deg, ${moment.accentColor}, transparent 42%, rgba(${moment.accentRgb}, 0.55))`,
                  }}
                />

                {/* Interactive panel container (150ms impact punch on moment lock-in) */}
                <div
                  ref={maskHostRef}
                  onPointerMove={handlePanelPointerMove}
                  onPointerLeave={handlePanelPointerLeave}
                  className={`relative aspect-[16/9] w-full bg-pitch overflow-hidden border border-manga-white/25 ${
                    isLeft ? "manga-clip-left" : "manga-clip-right"
                  } ${!isTouchDevice && !reducedMotion ? "cursor-crosshair" : ""}`}
                  style={
                    {
                      "--mx": "50%",
                      "--my": "50%",
                      "--gx": "50%",
                      "--gy": "50%",
                    } as React.CSSProperties
                  }
                >
                  {/* Scroll-driven Ken Burns zoom (1.0 -> 1.08) + directional focal pan (kept outside keyed punch/slash wrappers so GSAP never loses its DOM target) */}
                  <div
                    ref={panelImageRef}
                    className="w-full h-full will-change-transform bg-pitch"
                  >
                    {/* Impact punch wrapper (150ms micro-shake + contrast/chromatic-aberration flash on lock-in) */}
                    <div
                      key={punchTick}
                      className={`w-full h-full ${
                        punchTick > 0 && !reducedMotion
                          ? "animate-panel-impact-punch"
                          : ""
                      }`}
                    >
                      {imgStage === "fallback" ? (
                        <ProceduralPanelFallback moment={moment} />
                      ) : (
                        <div
                          key={slashTick}
                          className={`w-full h-full ${
                            slashTick > 0 && !reducedMotion
                              ? "animate-slash-reveal"
                              : ""
                          }`}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={
                              showingRaw
                                ? moment.originalPanelImage
                                : moment.panelImage
                            }
                            alt={moment.panelAlt}
                            loading={index < 2 ? "eager" : "lazy"}
                            onError={() => {
                              setImgStage((prev) =>
                                prev === "edited" ? "original" : "fallback"
                              );
                            }}
                            className={`w-full h-full select-none ${
                              showingRaw
                                ? "object-contain bg-pitch"
                                : "object-cover"
                            }`}
                          />
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Continuous Breathing Aura Pulse (mix-blend-screen synced to character hex) */}
                  {!reducedMotion && !showingRaw && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 mix-blend-screen animate-aura-breathe"
                      style={{
                        background: `radial-gradient(ellipse 68% 62% at 52% 46%, rgba(${moment.accentRgb}, 0.34) 0%, rgba(${moment.accentRgb}, 0.12) 48%, transparent 80%)`,
                      }}
                    />
                  )}

                  {/* Diagonal Manga-Slash Wipe Beam on AURA EDIT <-> RAW ORIGINAL toggle */}
                  {slashTick > 0 && !reducedMotion && (
                    <div
                      key={`slash-${slashTick}`}
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 left-0 w-24 animate-slash-beam z-30"
                      style={{
                        background: `linear-gradient(90deg, transparent, ${moment.accentColor}, #FFFFFF, ${moment.accentColor}, transparent)`,
                        boxShadow: `0 0 36px ${moment.accentColor}`,
                      }}
                    />
                  )}

                  {/* Specular Glare Sweep across ink lines during 3D hover tilt */}
                  {!isTouchDevice && !reducedMotion && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 mix-blend-overlay transition-opacity duration-300"
                      style={{
                        opacity: isHovered ? 0.55 : 0,
                        background: `radial-gradient(circle 280px at var(--gx) var(--gy), rgba(255,255,255,0.65), rgba(${moment.accentRgb}, 0.22) 38%, transparent 72%)`,
                      }}
                    />
                  )}

                  {/* Dark Halftone Veil (desktop interactive mask cuts right through it on hover) */}
                  {!isTouchDevice && !reducedMotion && (
                    <>
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 halftone-veil transition-opacity duration-300"
                        style={{
                          opacity: isHovered ? 0.86 : 0.38,
                          WebkitMaskImage: isHovered
                            ? "radial-gradient(circle 165px at var(--mx) var(--my), transparent 0%, transparent 56%, rgba(0,0,0,0.85) 82%, black 100%)"
                            : "none",
                          maskImage: isHovered
                            ? "radial-gradient(circle 165px at var(--mx) var(--my), transparent 0%, transparent 56%, rgba(0,0,0,0.85) 82%, black 100%)"
                            : "none",
                        }}
                      />

                      {/* Glowing Character-Colored Kinetic Speed Lines Exposed Under Cursor */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 mix-blend-screen transition-opacity duration-200"
                        style={{
                          opacity: isHovered ? 0.9 : 0,
                          backgroundImage: `repeating-conic-gradient(from 0deg at var(--mx) var(--my), rgba(${moment.accentRgb}, 0.55) 0deg 2deg, transparent 2deg 9deg)`,
                          WebkitMaskImage:
                            "radial-gradient(circle 175px at var(--mx) var(--my), rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.55) 58%, transparent 100%)",
                          maskImage:
                            "radial-gradient(circle 175px at var(--mx) var(--my), rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.55) 58%, transparent 100%)",
                        }}
                      />

                      {/* Crisp Reticle Ring Around Cursor */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 transition-opacity duration-200"
                        style={{
                          opacity: isHovered ? 1 : 0,
                          background: `radial-gradient(circle 152px at var(--mx) var(--my), transparent 95%, rgba(${moment.accentRgb}, 0.85) 97.5%, transparent 100%)`,
                        }}
                      />
                    </>
                  )}

                  {/* Crisp Panel Corner Telemetry Overlay + Slash-Wipe Raw/Edited Toggle */}
                  <div className="pointer-events-none absolute top-3 left-4 right-4 z-20 flex items-center justify-between gap-2 font-mono text-[10px] tracking-[0.22em] uppercase">
                    <div className="flex items-center gap-2 pointer-events-auto">
                      <span className="px-2 py-0.5 bg-pitch/85 border border-manga-white/20 text-manga-white/90">
                        PANEL {moment.index} // MANGA INK
                      </span>
                      <button
                        type="button"
                        onClick={handleToggleRaw}
                        title="Slash-toggle between aura-accented manga edit and untouched original scan"
                        className="px-2 py-0.5 bg-pitch/85 border border-manga-white/25 hover:border-manga-white text-manga-white/80 hover:text-manga-white transition-colors cursor-pointer"
                        style={{
                          borderColor: showRawOriginal
                            ? moment.accentColor
                            : "rgba(245,245,245,0.25)",
                          color: showRawOriginal ? moment.accentColor : undefined,
                        }}
                      >
                        {showRawOriginal ? "RAW ORIGINAL" : "AURA EDIT"}
                      </button>
                    </div>
                    {!isTouchDevice && !reducedMotion && (
                      <span
                        className="px-2 py-0.5 bg-pitch/85 border text-manga-white/80"
                        style={{
                          borderColor: isHovered
                            ? moment.accentColor
                            : "rgba(245,245,245,0.2)",
                          color: isHovered ? moment.accentColor : undefined,
                        }}
                      >
                        {isHovered ? "HALFTONE BREACHED" : "HOVER TO SLICE VEIL"}
                      </span>
                    )}
                  </div>

                  {/* Bottom ink framing rule */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-0 inset-x-0 h-1"
                    style={{
                      background: `linear-gradient(90deg, transparent, ${moment.accentColor}, transparent)`,
                    }}
                  />
                </div>
              </div>

              {/* Manga gutter index number outside frame */}
              <div
                aria-hidden="true"
                className={`hidden md:flex items-center gap-3 mt-3 font-mono text-[10px] tracking-[0.26em] uppercase text-manga-white/40 ${
                  isLeft ? "justify-end" : "justify-start"
                }`}
              >
                <span>
                  FRAME_SEQ // {moment.index} OF {String(totalCount).padStart(2, "0")}
                </span>
                <span
                  className="inline-block w-8 h-[1px]"
                  style={{ backgroundColor: moment.accentColor }}
                />
                <span>{moment.accentColor}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
