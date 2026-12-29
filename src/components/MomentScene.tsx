"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { MomentPanel, PeakMoment } from "@/data/moments";
import {
  isConstrainedNetwork,
  toLegacyPngFallback,
  withRetryParam,
} from "@/lib/imageLoading";
import ProceduralPanelFallback from "@/components/ProceduralPanelFallback";
import ResilientThumb from "@/components/ResilientThumb";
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
  const bgMotionRef = useRef<HTMLDivElement | null>(null);
  const fgCutoutRef = useRef<HTMLDivElement | null>(null);
  const speedBurstRef = useRef<HTMLDivElement | null>(null);
  const dispMapRef = useRef<SVGFEDisplacementMapElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const mainImgRef = useRef<HTMLImageElement | null>(null);
  const cutoutImgRef = useRef<HTMLImageElement | null>(null);
  const mainRetryTimerRef = useRef<number | null>(null);
  const cutoutRetryTimerRef = useRef<number | null>(null);
  const impactTextRef = useRef<HTMLDivElement | null>(null);
  const metaRef = useRef<HTMLDivElement | null>(null);
  const maskHostRef = useRef<HTMLDivElement | null>(null);
  const motionTlRef = useRef<gsap.core.Timeline | null>(null);

  const [activePanelIdx, setActivePanelIdx] = useState(0);
  const [mainCandidateIdx, setMainCandidateIdx] = useState(0);
  const [mainRetryCount, setMainRetryCount] = useState(0);
  const [mainLoadState, setMainLoadState] = useState<"loading" | "loaded" | "error">("loading");
  const [cutoutCandidateIdx, setCutoutCandidateIdx] = useState(0);
  const [cutoutRetryCount, setCutoutRetryCount] = useState(0);
  const [cutoutLoaded, setCutoutLoaded] = useState(false);
  const [cutoutFailed, setCutoutFailed] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [showRawOriginal, setShowRawOriginal] = useState(false);
  const [constrainedNet, setConstrainedNet] = useState(false);
  const [slashTick, setSlashTick] = useState(0);
  const [shakeTick, setShakeTick] = useState(0);
  const [punchTick, setPunchTick] = useState(0);
  const [motionReplayTick, setMotionReplayTick] = useState(0);
  const [isMotionPlaying, setIsMotionPlaying] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isInView, setIsInView] = useState(index === 0);
  const [nearViewport, setNearViewport] = useState(index < 2);

  const activePanel: MomentPanel = moment.panels[activePanelIdx] ?? moment.panels[0];

  useEffect(() => {
    setConstrainedNet(isConstrainedNetwork());
  }, []);

  // Ordered fallback chain for the main panel image
  // (mobile/slow WebP -> full WebP -> legacy PNG -> alternate -> legacy PNG)
  const mainCandidates = useMemo(() => {
    const preferCompact = isTouchDevice || constrainedNet;
    const editedPrimary =
      preferCompact && activePanel.mobilePanelImage
        ? activePanel.mobilePanelImage
        : activePanel.panelImage;
    const primary = showRawOriginal
      ? activePanel.originalPanelImage
      : editedPrimary;
    const secondary = showRawOriginal
      ? activePanel.panelImage
      : activePanel.originalPanelImage;
    const list: string[] = [];
    const pushUnique = (u?: string | null) => {
      if (u && !list.includes(u)) list.push(u);
    };
    pushUnique(primary);
    if (!showRawOriginal && preferCompact && activePanel.panelImage) {
      pushUnique(activePanel.panelImage);
    }
    pushUnique(toLegacyPngFallback(primary));
    pushUnique(secondary);
    pushUnique(toLegacyPngFallback(secondary));
    return list;
  }, [
    activePanel.mobilePanelImage,
    activePanel.originalPanelImage,
    activePanel.panelImage,
    constrainedNet,
    isTouchDevice,
    showRawOriginal,
  ]);

  // Ordered fallback chain for optional 2.5D foreground cutout
  const cutoutCandidates = useMemo(() => {
    if (!activePanel.foregroundCutout) return [];
    const list: string[] = [];
    const pushUnique = (u?: string | null) => {
      if (u && !list.includes(u)) list.push(u);
    };
    pushUnique(activePanel.foregroundCutout);
    pushUnique(toLegacyPngFallback(activePanel.foregroundCutout));
    return list;
  }, [activePanel.foregroundCutout]);

  const currentMainBase = mainCandidates[mainCandidateIdx] ?? "";
  const currentMainSrc = currentMainBase
    ? withRetryParam(currentMainBase, mainRetryCount)
    : "";
  const currentCutoutBase = cutoutCandidates[cutoutCandidateIdx] ?? "";
  const currentCutoutSrc = currentCutoutBase
    ? withRetryParam(currentCutoutBase, cutoutRetryCount)
    : "";

  const shouldLoadMain = nearViewport || isInView || index < 2;
  const hasCutout =
    Boolean(currentCutoutSrc) &&
    !cutoutFailed &&
    !constrainedNet &&
    !showRawOriginal &&
    !activePanel.comingSoon;
  const hasVideo =
    Boolean(activePanel.motionVideo) &&
    !videoFailed &&
    !constrainedNet &&
    !showRawOriginal &&
    !activePanel.comingSoon &&
    isInView;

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
    rafId: 0,
  });

  useEffect(() => {
    const tiltRef = tiltStateRef.current;
    return () => {
      if (tiltRef.rafId) window.cancelAnimationFrame(tiltRef.rafId);
      if (mainRetryTimerRef.current) window.clearTimeout(mainRetryTimerRef.current);
      if (cutoutRetryTimerRef.current) window.clearTimeout(cutoutRetryTimerRef.current);
      motionTlRef.current?.kill();
    };
  }, []);

  // Native IntersectionObserver for reliable proximity preloading on mobile/slow connections
  // (does not rely on GSAP ScrollTrigger offsets or buggy mobile Safari loading="lazy")
  useEffect(() => {
    if (nearViewport) return;
    const section = sectionRef.current;
    if (!section || typeof IntersectionObserver === "undefined") {
      setNearViewport(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setNearViewport(true);
          observer.disconnect();
        }
      },
      { rootMargin: "900px 0px" }
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, [nearViewport]);

  const resetMainImageLoading = useCallback(() => {
    if (mainRetryTimerRef.current) {
      window.clearTimeout(mainRetryTimerRef.current);
      mainRetryTimerRef.current = null;
    }
    if (cutoutRetryTimerRef.current) {
      window.clearTimeout(cutoutRetryTimerRef.current);
      cutoutRetryTimerRef.current = null;
    }
    setMainCandidateIdx(0);
    setMainRetryCount(0);
    setMainLoadState("loading");
    setCutoutCandidateIdx(0);
    setCutoutRetryCount(0);
    setCutoutLoaded(false);
    setCutoutFailed(false);
  }, []);

  // Catch images already resolved from browser cache before React attached onLoad
  useEffect(() => {
    if (!shouldLoadMain || !currentMainSrc || mainLoadState === "error") return;
    const img = mainImgRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      setMainLoadState("loaded");
    }
  }, [shouldLoadMain, currentMainSrc, mainLoadState]);

  // Catch cutouts already resolved from browser cache
  useEffect(() => {
    if (!shouldLoadMain || !hasCutout || !currentCutoutSrc) return;
    const img = cutoutImgRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      setCutoutLoaded(true);
    }
  }, [shouldLoadMain, hasCutout, currentCutoutSrc]);

  // Slow/hung mobile connection watchdog: retry once if an image stalls in "loading" for 16s
  useEffect(() => {
    if (!shouldLoadMain || !currentMainSrc || mainLoadState !== "loading") return;
    const stallTimer = window.setTimeout(() => {
      const img = mainImgRef.current;
      if (img && img.complete && img.naturalWidth > 0) {
        setMainLoadState("loaded");
        return;
      }
      if (mainRetryCount < 2) {
        setMainRetryCount((c) => c + 1);
      } else if (mainCandidateIdx + 1 < mainCandidates.length) {
        setMainCandidateIdx((idx) => idx + 1);
        setMainRetryCount(0);
      }
    }, 16000);
    return () => window.clearTimeout(stallTimer);
  }, [
    shouldLoadMain,
    currentMainSrc,
    mainLoadState,
    mainRetryCount,
    mainCandidateIdx,
    mainCandidates.length,
  ]);

  // Auto-recover when network reconnects or when user scrolls back into a failed section
  useEffect(() => {
    if (mainLoadState !== "error") return;
    const handleOnline = () => resetMainImageLoading();
    window.addEventListener("online", handleOnline);
    return () => window.removeEventListener("online", handleOnline);
  }, [mainLoadState, resetMainImageLoading]);

  useEffect(() => {
    if (isInView && mainLoadState === "error") {
      resetMainImageLoading();
    }
  }, [isInView, mainLoadState, resetMainImageLoading]);

  const handleMainImageError = useCallback(() => {
    if (mainRetryTimerRef.current) {
      window.clearTimeout(mainRetryTimerRef.current);
      mainRetryTimerRef.current = null;
    }
    if (mainRetryCount < 2) {
      const nextAttempt = mainRetryCount + 1;
      mainRetryTimerRef.current = window.setTimeout(() => {
        setMainRetryCount(nextAttempt);
      }, 1100 * nextAttempt);
      return;
    }
    if (mainCandidateIdx + 1 < mainCandidates.length) {
      setMainCandidateIdx((idx) => idx + 1);
      setMainRetryCount(0);
      return;
    }
    setMainLoadState("error");
  }, [mainRetryCount, mainCandidateIdx, mainCandidates.length]);

  const handleCutoutError = useCallback(() => {
    if (cutoutRetryTimerRef.current) {
      window.clearTimeout(cutoutRetryTimerRef.current);
      cutoutRetryTimerRef.current = null;
    }
    if (cutoutRetryCount < 1) {
      const nextAttempt = cutoutRetryCount + 1;
      cutoutRetryTimerRef.current = window.setTimeout(() => {
        setCutoutRetryCount(nextAttempt);
      }, 1200);
      return;
    }
    if (cutoutCandidateIdx + 1 < cutoutCandidates.length) {
      setCutoutCandidateIdx((idx) => idx + 1);
      setCutoutRetryCount(0);
      return;
    }
    setCutoutFailed(true);
  }, [cutoutRetryCount, cutoutCandidateIdx, cutoutCandidates.length]);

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
          tiltWrapRef.current.style.transform =
            "perspective(1100px) rotateX(0deg) rotateY(0deg)";
        }
        state.rafId = 0;
        return;
      }

      state.rafId = window.requestAnimationFrame(step);
    };

    state.rafId = window.requestAnimationFrame(step);
  };

  // 1.5-Second Character Movement Engine (Hybrid 2.5D Cutout + Focal Ripple + Video Slot)
  const runPanelMotion = useCallback(() => {
    motionTlRef.current?.kill();

    const bgEl = bgMotionRef.current;
    const fgEl = fgCutoutRef.current;
    const burstEl = speedBurstRef.current;
    const dispEl = dispMapRef.current;

    if (!bgEl) return;

    // Always clear any previous SVG displacement filter so interrupted timelines never leave it stuck
    bgEl.style.filter = "none";
    if (dispEl) dispEl.setAttribute("scale", "0");

    // Reset transforms cleanly for reduced motion or pending placeholder slots
    if (reducedMotion || activePanel.comingSoon) {
      gsap.set(bgEl, { clearProps: "transform,filter" });
      if (fgEl) gsap.set(fgEl, { clearProps: "transform,filter,opacity" });
      if (burstEl) gsap.set(burstEl, { opacity: 0 });
      setIsMotionPlaying(false);
      return;
    }

    const focal = activePanel.focalPoint ?? { x: 50, y: 45 };
    const origin = `${focal.x}% ${focal.y}%`;
    const isLeft = moment.panelSkew === "left";
    const dir = isLeft ? 1 : -1;

    setIsMotionPlaying(true);

    const tl = gsap.timeline({
      onComplete: () => {
        if (dispEl) dispEl.setAttribute("scale", "0");
        bgEl.style.filter = "none";
        setIsMotionPlaying(false);
      },
    });
    motionTlRef.current = tl;

    if (hasCutout && fgEl) {
      // === PRIMARY MODE A: True 2.5D Motion Manga (Independent FG Cutout + BG Separation) ===
      gsap.set(bgEl, { transformOrigin: origin });
      gsap.set(fgEl, { transformOrigin: origin });

      if (activePanel.motionType === "lunge") {
        tl.fromTo(
          bgEl,
          { scale: 1.07, xPercent: 0, yPercent: 0 },
          { scale: 1.0, xPercent: -2.2 * dir, yPercent: 1.0, duration: 1.5, ease: "power3.out" },
          0
        )
          .fromTo(
            fgEl,
            { scale: 1.0, xPercent: 0, yPercent: 0, rotation: 0 },
            {
              scale: 1.13,
              xPercent: 3.0 * dir,
              yPercent: -1.8,
              rotation: 1.1 * dir,
              duration: 1.5,
              ease: "power3.out",
            },
            0
          );
      } else if (activePanel.motionType === "float") {
        tl.fromTo(
          bgEl,
          { scale: 1.04, yPercent: -1.5 },
          { scale: 1.0, yPercent: 1.8, duration: 1.5, ease: "power2.out" },
          0
        ).fromTo(
          fgEl,
          { scale: 1.0, yPercent: 3.2, rotation: -1.2 },
          { scale: 1.09, yPercent: -2.4, rotation: 0.8, duration: 1.5, ease: "power2.out" },
          0
        );
      } else if (activePanel.motionType === "impact") {
        tl.fromTo(
          bgEl,
          { scale: 1.08, xPercent: -1.2 * dir },
          { scale: 1.0, xPercent: 0, duration: 1.5, ease: "power3.out" },
          0
        )
          .fromTo(
            fgEl,
            { scale: 0.94, xPercent: -1.5 * dir, yPercent: 1.4 },
            { scale: 1.12, xPercent: 1.6 * dir, yPercent: -1.4, duration: 0.34, ease: "power4.out" },
            0
          )
          .to(
            fgEl,
            { scale: 1.09, duration: 1.16, ease: "power2.out" },
            0.34
          );
      } else if (activePanel.motionType === "slash") {
        tl.fromTo(
          bgEl,
          { scale: 1.06, xPercent: 1.8 * dir },
          { scale: 1.0, xPercent: -1.6 * dir, duration: 1.5, ease: "power3.out" },
          0
        ).fromTo(
          fgEl,
          { scale: 1.0, xPercent: -3.2 * dir, skewX: -2.5 * dir },
          { scale: 1.11, xPercent: 2.2 * dir, skewX: 0, duration: 1.5, ease: "power3.out" },
          0
        );
      } else {
        // surge
        tl.fromTo(
          bgEl,
          { scale: 1.06, yPercent: 2.0 },
          { scale: 1.0, yPercent: -1.2, duration: 1.5, ease: "power3.out" },
          0
        ).fromTo(
          fgEl,
          { scale: 0.98, yPercent: 3.8 },
          { scale: 1.12, yPercent: -2.0, duration: 1.5, ease: "power3.out" },
          0
        );
      }

      // Kinetic speed lines burst between BG and FG cutout
      if (burstEl) {
        tl.fromTo(
          burstEl,
          { opacity: 0, scale: 0.92 },
          { opacity: 0.72, scale: 1.06, duration: 0.28, ease: "power2.out" },
          0.02
        ).to(burstEl, { opacity: 0, scale: 1.14, duration: 1.15, ease: "power2.inOut" }, 0.32);
      }
    } else {
      // === PRIMARY MODE B: Focal-Zoom + Subtle SVG Turbulence Ripple Displacement (1.5s) ===
      // NOTE: Skip SVG feDisplacementMap filter on touch/mobile devices because iOS Safari / WebKit
      // drops hardware-accelerated image textures when combining filter:url(#...) with clip-path/transforms.
      gsap.set(bgEl, { transformOrigin: origin });
      const rippleObj = { scale: 0 };

      if (dispEl && !isTouchDevice) {
        bgEl.style.filter = `url(#panel-ripple-${moment.id})`;
        tl.to(
          rippleObj,
          {
            scale: activePanel.motionType === "impact" ? 16 : 11,
            duration: 0.35,
            ease: "power2.out",
            onUpdate: () => dispEl.setAttribute("scale", rippleObj.scale.toFixed(2)),
          },
          0
        ).to(
          rippleObj,
          {
            scale: 0,
            duration: 1.12,
            ease: "power3.out",
            onUpdate: () => dispEl.setAttribute("scale", rippleObj.scale.toFixed(2)),
          },
          0.35
        );
      }

      if (activePanel.motionType === "float") {
        tl.fromTo(
          bgEl,
          { scale: 1.0, yPercent: 2.0 },
          { scale: 1.08, yPercent: -1.6, duration: 1.5, ease: "power2.out" },
          0
        );
      } else if (activePanel.motionType === "impact") {
        tl.fromTo(
          bgEl,
          { scale: 1.0, xPercent: 0 },
          { scale: 1.11, xPercent: 1.2 * dir, duration: 0.32, ease: "power4.out" },
          0
        ).to(bgEl, { scale: 1.07, duration: 1.18, ease: "power2.out" }, 0.32);
      } else {
        tl.fromTo(
          bgEl,
          { scale: 1.0, xPercent: -1.5 * dir, yPercent: 1.0 },
          { scale: 1.09, xPercent: 1.4 * dir, yPercent: -1.2, duration: 1.5, ease: "power3.out" },
          0
        );
      }

      if (burstEl) {
        tl.fromTo(
          burstEl,
          { opacity: 0 },
          { opacity: 0.45, duration: 0.25, ease: "power2.out" },
          0
        ).to(burstEl, { opacity: 0, duration: 1.2, ease: "power2.out" }, 0.26);
      }
    }
  }, [activePanel, hasCutout, isTouchDevice, moment.id, moment.panelSkew, reducedMotion]);

  // Trigger 1.5s character motion once active panel is in view AND image has loaded
  useEffect(() => {
    if (!isInView || mainLoadState !== "loaded") return;
    runPanelMotion();
  }, [isInView, mainLoadState, activePanelIdx, motionReplayTick, hasCutout, runPanelMotion]);

  // Manage optional AI motionVideo play/pause based on viewport visibility
  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    if (hasVideo && isInView && !reducedMotion) {
      vid.currentTime = 0;
      void vid.play().catch(() => {});
    } else {
      vid.pause();
    }
  }, [hasVideo, isInView, activePanelIdx, motionReplayTick, reducedMotion]);

  // Reset image/cutout/video fallback flags when switching panels
  const selectPanel = useCallback(
    (nextIdx: number) => {
      const clamped = ((nextIdx % moment.panels.length) + moment.panels.length) % moment.panels.length;
      if (clamped === activePanelIdx) {
        setMotionReplayTick((n) => n + 1);
        return;
      }
      resetMainImageLoading();
      setVideoFailed(false);
      setActivePanelIdx(clamped);
      if (!reducedMotion) {
        setSlashTick((n) => n + 1);
      }
    },
    [activePanelIdx, moment.panels.length, reducedMotion, resetMainImageLoading]
  );

  // Keyboard Left/Right navigation across the 5 panels while this moment is active in view
  useEffect(() => {
    if (!isInView) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.key === "ArrowRight") {
        e.preventDefault();
        selectPanel(activePanelIdx + 1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        selectPanel(activePanelIdx - 1);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isInView, activePanelIdx, selectPanel]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    let stInstance: ScrollTrigger | null = null;
    const mm = gsap.matchMedia();

    const ctx = gsap.context(() => {
      // Proximity observer for strictly lazy-loading panel 02–05 thumbnails & video slots
      ScrollTrigger.create({
        trigger: section,
        start: "top 165%",
        end: "bottom -65%",
        onEnter: () => setNearViewport(true),
        onEnterBack: () => setNearViewport(true),
      });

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
              if (self.isActive) setNearViewport(true);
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

        // Scroll-driven Ken Burns dynamic zoom (1.0 -> 1.08) + directional focal pan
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

        if (metaRef.current) {
          tl.fromTo(
            metaRef.current,
            { y: 32, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.32, ease: "power4.out" },
            0.18
          );
        }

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
            if (self.isActive) setNearViewport(true);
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
    resetMainImageLoading();
    setShowRawOriginal((prev) => !prev);
    if (!reducedMotion) {
      setSlashTick((n) => n + 1);
    }
  };

  const handleReplayMotion = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    setMotionReplayTick((n) => n + 1);
  };

  const isLeft = moment.panelSkew === "left";
  const showingRaw =
    showRawOriginal ||
    (currentMainBase !== "" &&
      (currentMainBase === activePanel.originalPanelImage ||
        currentMainBase === toLegacyPngFallback(activePanel.originalPanelImage)));
  const showFallback =
    Boolean(activePanel.comingSoon) ||
    mainLoadState === "error" ||
    mainCandidates.length === 0;

  return (
    <section
      ref={sectionRef}
      id={moment.id}
      aria-label={`${moment.character} — ${moment.title}`}
      className="relative z-10 min-h-screen w-full flex items-center justify-center overflow-hidden border-t border-manga-white/10 bg-pitch/55"
    >
      {/* Hidden lightweight SVG turbulence displacement filter for non-cutout 1.5s ripple motion */}
      <svg className="absolute w-0 h-0 pointer-events-none" aria-hidden="true">
        <defs>
          <filter id={`panel-ripple-${moment.id}`}>
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.014 0.028"
              numOctaves="2"
              seed={index + 3}
              result="noise"
            />
            <feDisplacementMap
              ref={dispMapRef}
              in="SourceGraphic"
              in2="noise"
              scale="0"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      {/* Diagonal slice wrapper */}
      <div
        ref={sliceWrapRef}
        className="relative w-full min-h-screen flex items-center py-16 md:py-20 px-5 md:px-10"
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

        <div className="relative z-20 max-w-[1380px] w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-9 items-center">
          {/* Editorial Info + Impact Typography Column */}
          <div
            className={`lg:col-span-5 flex flex-col justify-center ${
              isLeft ? "lg:order-1" : "lg:order-2"
            }`}
          >
            {/* Top metadata tag line */}
            <div className="flex flex-wrap items-center gap-2.5 font-mono text-[10px] md:text-[11px] tracking-[0.22em] uppercase text-manga-white/60 mb-2.5">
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

            {/* Character Name Slam + Micro-Shake */}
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
                  className="font-impact text-[14.5vw] sm:text-[10vw] lg:text-[5.8rem] xl:text-[6.6rem] font-black uppercase text-manga-white tracking-[-0.03em]"
                  style={{
                    textShadow: `0 0 36px rgba(${moment.accentRgb}, 0.34)`,
                  }}
                >
                  {moment.character}
                </h2>
              </div>
            </div>

            {/* Moment title & chapter metadata */}
            <div ref={metaRef} className="mt-3.5 space-y-4">
              <div className="flex items-baseline justify-between gap-4 border-b border-manga-white/15 pb-3">
                <div>
                  <h3 className="font-impact text-3xl md:text-4xl font-extrabold tracking-wide uppercase text-manga-white">
                    {moment.impactWord}
                  </h3>
                  <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-manga-white/55 mt-0.5">
                    {activePanel.title}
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
              <div className="pt-1 space-y-2.5">
                <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.22em] uppercase">
                  <span className="text-manga-white/55">{activePanel.chapterTag}</span>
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

          {/* Angled Manga Panel Artwork + 2.5D Motion Engine + 5-Panel Filmstrip Selector */}
          <div className={`lg:col-span-7 ${isLeft ? "lg:order-2" : "lg:order-1"}`}>
            <div ref={panelFrameRef} className="relative group">
              {/* 3D Perspective Tilt Wrapper (preserve-3d disabled on touch to avoid iOS Safari texture eviction) */}
              <div
                ref={tiltWrapRef}
                className={`relative ${isInView && !isTouchDevice ? "will-change-transform" : ""}`}
                style={isTouchDevice ? undefined : { transformStyle: "preserve-3d" }}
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

                {/* Interactive panel container */}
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
                  {/* Outer Ken Burns Scroll Zoom & Directional Pan wrapper (kept unkeyed so GSAP never loses ref) */}
                  <div
                    ref={panelImageRef}
                    className={`w-full h-full bg-pitch ${isInView ? "will-change-transform" : ""}`}
                  >
                    {/* Impact Punch wrapper (150ms lock-in micro-shake + chromatic flash) */}
                    <div
                      key={punchTick}
                      className={`relative w-full h-full ${
                        punchTick > 0 && !reducedMotion
                          ? "animate-panel-impact-punch"
                          : ""
                      }`}
                    >
                      {/* Slash-wipe reveal container */}
                      <div
                        key={slashTick}
                        className={`relative w-full h-full ${
                          slashTick > 0 && !reducedMotion
                            ? "animate-slash-reveal"
                            : ""
                        }`}
                      >
                        {showFallback ? (
                          <div className="relative w-full h-full">
                            <ProceduralPanelFallback
                              moment={moment}
                              panelIndex={activePanel.index}
                              panelTitle={activePanel.title}
                              comingSoon={activePanel.comingSoon}
                            />
                            {!activePanel.comingSoon && (
                              <div className="absolute bottom-4 right-4 z-20">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    resetMainImageLoading();
                                  }}
                                  className="px-3 py-1.5 bg-pitch/90 border font-mono text-[10px] tracking-[0.2em] uppercase text-manga-white hover:bg-manga-white hover:text-pitch transition-colors cursor-pointer"
                                  style={{ borderColor: moment.accentColor }}
                                >
                                  &#8635; RETRY IMAGE
                                </button>
                              </div>
                            )}
                          </div>
                        ) : (
                          <>
                            {/* Slow-network / mobile loading shimmer overlay */}
                            {mainLoadState !== "loaded" && (
                              <div
                                aria-live="polite"
                                className="pointer-events-none absolute inset-0 z-[15] bg-pitch flex flex-col items-center justify-center gap-2.5"
                              >
                                <div className="absolute inset-0 halftone-overlay opacity-45" />
                                <div
                                  className="w-24 h-[2px] animate-pulse"
                                  style={{
                                    backgroundColor: moment.accentColor,
                                    boxShadow: `0 0 14px ${moment.accentColor}`,
                                  }}
                                />
                                <span className="relative font-mono text-[10px] tracking-[0.26em] uppercase text-manga-white/70">
                                  LOADING PANEL // {activePanel.index}
                                  {mainRetryCount > 0 ? ` (RETRY ${mainRetryCount})` : ""}
                                </span>
                              </div>
                            )}

                            {/* Layer 1: Background Manga Artwork (independent 1.5s motion layer) */}
                            <div
                              ref={bgMotionRef}
                              className={`absolute inset-0 w-full h-full bg-pitch ${
                                isInView ? "will-change-transform" : ""
                              }`}
                            >
                              {shouldLoadMain && currentMainSrc && (
                                /* eslint-disable-next-line @next/next/no-img-element */
                                <img
                                  key={currentMainSrc}
                                  ref={mainImgRef}
                                  src={currentMainSrc}
                                  alt={`${moment.character} — ${activePanel.title}`}
                                  loading="eager"
                                  decoding="async"
                                  fetchPriority={isInView || index === 0 ? "high" : "auto"}
                                  onLoad={() => setMainLoadState("loaded")}
                                  onError={handleMainImageError}
                                  className={`w-full h-full select-none transition-opacity duration-300 ${
                                    showingRaw
                                      ? "object-contain bg-pitch"
                                      : "object-cover"
                                  } ${mainLoadState === "loaded" ? "opacity-100" : "opacity-0"}`}
                                />
                              )}
                            </div>

                            {/* Layer 2: Kinetic Speed-Line Flash sandwiched between BG & FG cutout */}
                            {!reducedMotion && (
                              <div
                                ref={speedBurstRef}
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-0 opacity-0 mix-blend-screen"
                                style={{
                                  backgroundImage: `repeating-conic-gradient(from 0deg at ${
                                    activePanel.focalPoint?.x ?? 50
                                  }% ${
                                    activePanel.focalPoint?.y ?? 45
                                  }%, rgba(${moment.accentRgb}, 0.52) 0deg 2deg, transparent 2deg 11deg)`,
                                }}
                              />
                            )}

                            {/* Layer 3: Independent Transparent Foreground Character Cutout (True 2.5D Depth!) */}
                            {shouldLoadMain && hasCutout && currentCutoutSrc && (
                              <div
                                ref={fgCutoutRef}
                                className={`pointer-events-none absolute inset-0 w-full h-full z-[8] transition-opacity duration-300 ${
                                  isInView ? "will-change-transform" : ""
                                } ${
                                  cutoutLoaded && mainLoadState === "loaded"
                                    ? "opacity-100"
                                    : "opacity-0"
                                }`}
                                style={{
                                  filter: `drop-shadow(0 0 18px rgba(${moment.accentRgb}, 0.45))`,
                                }}
                              >
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  key={currentCutoutSrc}
                                  ref={cutoutImgRef}
                                  src={currentCutoutSrc}
                                  alt=""
                                  aria-hidden="true"
                                  loading="eager"
                                  decoding="async"
                                  onLoad={() => setCutoutLoaded(true)}
                                  onError={handleCutoutError}
                                  className="w-full h-full object-cover select-none"
                                />
                              </div>
                            )}

                            {/* Optional AI Motion Video Slot (lazy-mounted only when defined & in view) */}
                            {hasVideo && activePanel.motionVideo && (
                              <video
                                ref={videoRef}
                                src={activePanel.motionVideo}
                                muted
                                playsInline
                                loop
                                preload="none"
                                onError={() => setVideoFailed(true)}
                                className="pointer-events-none absolute inset-0 w-full h-full object-cover z-[9]"
                              />
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Continuous Breathing Aura Pulse (mix-blend-screen synced to character hex) */}
                  {!reducedMotion && !showingRaw && !showFallback && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 z-[10] mix-blend-screen animate-aura-breathe"
                      style={{
                        background: `radial-gradient(ellipse 68% 62% at ${
                          activePanel.focalPoint?.x ?? 52
                        }% ${
                          activePanel.focalPoint?.y ?? 46
                        }%, rgba(${moment.accentRgb}, 0.34) 0%, rgba(${moment.accentRgb}, 0.12) 48%, transparent 80%)`,
                      }}
                    />
                  )}

                  {/* Diagonal Manga-Slash Wipe Beam on Panel Switch / AURA EDIT <-> RAW ORIGINAL */}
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
                      className="pointer-events-none absolute inset-0 z-[11] mix-blend-overlay transition-opacity duration-300"
                      style={{
                        opacity: isHovered ? 0.55 : 0,
                        background: `radial-gradient(circle 280px at var(--gx) var(--gy), rgba(255,255,255,0.65), rgba(${moment.accentRgb}, 0.22) 38%, transparent 72%)`,
                      }}
                    />
                  )}

                  {/* Dark Halftone Veil + Cursor-Reactive Speed Lines Spotlight */}
                  {!isTouchDevice && !reducedMotion && !showFallback && (
                    <>
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 z-[12] halftone-veil transition-opacity duration-300"
                        style={{
                          opacity: isHovered ? 0.84 : 0.34,
                          WebkitMaskImage: isHovered
                            ? "radial-gradient(circle 165px at var(--mx) var(--my), transparent 0%, transparent 56%, rgba(0,0,0,0.85) 82%, black 100%)"
                            : "none",
                          maskImage: isHovered
                            ? "radial-gradient(circle 165px at var(--mx) var(--my), transparent 0%, transparent 56%, rgba(0,0,0,0.85) 82%, black 100%)"
                            : "none",
                        }}
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 z-[13] mix-blend-screen transition-opacity duration-200"
                        style={{
                          opacity: isHovered ? 0.9 : 0,
                          backgroundImage: `repeating-conic-gradient(from 0deg at var(--mx) var(--my), rgba(${moment.accentRgb}, 0.55) 0deg 2deg, transparent 2deg 9deg)`,
                          WebkitMaskImage:
                            "radial-gradient(circle 175px at var(--mx) var(--my), rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.55) 58%, transparent 100%)",
                          maskImage:
                            "radial-gradient(circle 175px at var(--mx) var(--my), rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.55) 58%, transparent 100%)",
                        }}
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 z-[14] transition-opacity duration-200"
                        style={{
                          opacity: isHovered ? 1 : 0,
                          background: `radial-gradient(circle 152px at var(--mx) var(--my), transparent 95%, rgba(${moment.accentRgb}, 0.85) 97.5%, transparent 100%)`,
                        }}
                      />
                    </>
                  )}

                  {/* Panel Top Telemetry Bar: Index + AURA EDIT/RAW Toggle + REPLAY MOTION */}
                  <div className="pointer-events-none absolute top-3 left-4 right-4 z-20 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] tracking-[0.2em] uppercase">
                    <div className="flex flex-wrap items-center gap-1.5 pointer-events-auto">
                      <span className="px-2 py-0.5 bg-pitch/85 border border-manga-white/20 text-manga-white/90">
                        {activePanel.index}/05 // {hasCutout ? "2.5D DEPTH" : activePanel.motionType.toUpperCase()}
                      </span>

                      {!activePanel.comingSoon && (
                        <>
                          <button
                            type="button"
                            onClick={handleToggleRaw}
                            title="Slash-toggle between aura-accented manga edit and untouched original scan"
                            className="px-2 py-0.5 bg-pitch/85 border hover:border-manga-white text-manga-white/85 hover:text-manga-white transition-colors cursor-pointer"
                            style={{
                              borderColor: showRawOriginal
                                ? moment.accentColor
                                : "rgba(245,245,245,0.25)",
                              color: showRawOriginal ? moment.accentColor : undefined,
                            }}
                          >
                            {showRawOriginal ? "RAW ORIGINAL" : "AURA EDIT"}
                          </button>

                          <button
                            type="button"
                            onClick={handleReplayMotion}
                            title="Replay 1.5-second character motion sequence"
                            className="px-2 py-0.5 bg-pitch/85 border border-manga-white/25 hover:border-manga-white text-manga-white/85 hover:text-manga-white transition-colors cursor-pointer flex items-center gap-1"
                            style={{
                              borderColor: isMotionPlaying
                                ? moment.accentColor
                                : "rgba(245,245,245,0.25)",
                              color: isMotionPlaying ? moment.accentColor : undefined,
                            }}
                          >
                            <span aria-hidden="true">&#8635;</span>
                            <span>REPLAY MOTION</span>
                          </button>
                        </>
                      )}
                    </div>

                    {!isTouchDevice && !reducedMotion && !showFallback && (
                      <span
                        className="hidden sm:inline-block px-2 py-0.5 bg-pitch/85 border text-manga-white/80"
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
                    className="pointer-events-none absolute bottom-0 inset-x-0 h-1 z-20"
                    style={{
                      background: `linear-gradient(90deg, transparent, ${moment.accentColor}, transparent)`,
                    }}
                  />
                </div>
              </div>

              {/* 5-Panel Manga Filmstrip Selector (Click or Left/Right Arrow Keys) */}
              <div
                aria-label={`${moment.character} 5-panel manga selector`}
                className="mt-3 flex items-center gap-2"
              >
                <button
                  type="button"
                  onClick={() => selectPanel(activePanelIdx - 1)}
                  aria-label="Previous panel"
                  className="shrink-0 w-7 h-12 md:h-14 border border-manga-white/20 bg-pitch/90 hover:border-manga-white text-manga-white/70 hover:text-manga-white font-mono text-xs flex items-center justify-center transition-colors cursor-pointer"
                >
                  &larr;
                </button>

                <div className="grid grid-cols-5 gap-2 flex-1">
                  {moment.panels.map((p, pIdx) => {
                    const isSelected = pIdx === activePanelIdx;
                    const shouldLoadThumb = pIdx === 0 || nearViewport;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => selectPanel(pIdx)}
                        aria-pressed={isSelected}
                        title={`${p.index} — ${p.title}`}
                        className="group/thumb relative h-12 md:h-14 overflow-hidden border bg-pitch/95 text-left transition-all duration-200 cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-ego-cyan"
                        style={{
                          borderColor: isSelected
                            ? moment.accentColor
                            : "rgba(245,245,245,0.16)",
                          boxShadow: isSelected
                            ? `0 0 14px rgba(${moment.accentRgb}, 0.35)`
                            : "none",
                        }}
                      >
                        {/* Top active indicator line */}
                        <span
                          aria-hidden="true"
                          className="absolute top-0 inset-x-0 h-[2px] z-10 transition-opacity"
                          style={{
                            backgroundColor: moment.accentColor,
                            opacity: isSelected ? 1 : 0,
                          }}
                        />

                        {!p.comingSoon && (p.thumbImage || p.panelImage) && shouldLoadThumb ? (
                          <>
                            <ResilientThumb
                              src={p.thumbImage ?? p.panelImage}
                              fallbackSrc={p.panelImage}
                              alt={`${moment.character} panel ${p.index}`}
                              eager={shouldLoadThumb}
                              accentColor={moment.accentColor}
                              placeholderLabel={p.index}
                              className={`w-full h-full object-cover transition-all duration-300 ${
                                isSelected
                                  ? "opacity-95 scale-105"
                                  : "opacity-45 grayscale group-hover/thumb:opacity-80 group-hover/thumb:grayscale-0"
                              }`}
                            />
                            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-pitch/90 via-pitch/20 to-transparent" />
                          </>
                        ) : (
                          <div className="w-full h-full halftone-overlay opacity-40 flex items-center justify-center">
                            <span className="font-mono text-[8px] tracking-[0.18em] text-manga-white/35">
                              {p.comingSoon ? "SOON" : p.index}
                            </span>
                          </div>
                        )}

                        {/* Corner index + 2.5D badge */}
                        <div className="absolute bottom-1 left-1.5 right-1.5 z-10 flex items-center justify-between font-mono text-[9px] tracking-[0.14em] leading-none">
                          <span
                            className="font-bold"
                            style={{
                              color: isSelected
                                ? moment.accentColor
                                : "rgba(245,245,245,0.75)",
                            }}
                          >
                            {p.index}
                          </span>
                          {p.foregroundCutout && (
                            <span
                              className="px-1 py-[1px] text-[7px] bg-pitch/85 border"
                              style={{
                                borderColor: moment.accentColor,
                                color: moment.accentColor,
                              }}
                            >
                              2.5D
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => selectPanel(activePanelIdx + 1)}
                  aria-label="Next panel"
                  className="shrink-0 w-7 h-12 md:h-14 border border-manga-white/20 bg-pitch/90 hover:border-manga-white text-manga-white/70 hover:text-manga-white font-mono text-xs flex items-center justify-center transition-colors cursor-pointer"
                >
                  &rarr;
                </button>
              </div>

              {/* Manga gutter index footer */}
              <div
                aria-hidden="true"
                className={`hidden md:flex items-center gap-3 mt-2 font-mono text-[10px] tracking-[0.24em] uppercase text-manga-white/40 ${
                  isLeft ? "justify-end" : "justify-start"
                }`}
              >
                <span>
                  FRAME_SEQ // {moment.index} OF {String(totalCount).padStart(2, "0")}
                </span>
                <span className="text-manga-white/20">|</span>
                <span>KEYS: &larr; / &rarr; SWITCH PANEL</span>
                <span
                  className="inline-block w-6 h-[1px]"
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
