"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  HERO_AURA_PRESET,
  PEAK_MOMENTS,
  type PeakMoment,
} from "@/data/moments";
import { egoAudio } from "@/lib/audio";
import AuraCanvas, { type LiveAuraTarget } from "@/components/AuraCanvas";
import ImpactLoader from "@/components/ImpactLoader";
import NavigationHud from "@/components/NavigationHud";
import MetavisionHud from "@/components/MetavisionHud";
import HeroSection from "@/components/HeroSection";
import MomentScene from "@/components/MomentScene";
import EgoIndex from "@/components/EgoIndex";
import Footer from "@/components/Footer";

gsap.registerPlugin(ScrollTrigger);

export default function PeakMomentsExperience() {
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [activeMoment, setActiveMoment] = useState<PeakMoment | null>(null);
  const [flashTick, setFlashTick] = useState(0);
  const lastActiveIdRef = useRef<string | null>(null);

  const auraTargetRef = useRef<LiveAuraTarget>({
    preset: HERO_AURA_PRESET,
    opacity: 1.0,
    scrollShift: 0,
    heroFocus: true,
  });

  const scrollTargetsRef = useRef<Map<string, () => number>>(new Map());
  const heroTriggerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const coarseQuery = window.matchMedia("(pointer: coarse)");

    const updateMedia = () => {
      setReducedMotion(motionQuery.matches);
      setIsTouchDevice(coarseQuery.matches || navigator.maxTouchPoints > 0);
    };

    updateMedia();
    motionQuery.addEventListener("change", updateMedia);
    coarseQuery.addEventListener("change", updateMedia);

    return () => {
      motionQuery.removeEventListener("change", updateMedia);
      coarseQuery.removeEventListener("change", updateMedia);
      egoAudio.dispose();
    };
  }, []);

  // Reset global WebGL aura back to Blue Lock Cyan when scrolled back into the Hero
  useEffect(() => {
    if (!heroTriggerRef.current) return;
    const trigger = ScrollTrigger.create({
      trigger: heroTriggerRef.current,
      start: "top center",
      end: "bottom 35%",
      onEnter: () => {
        setActiveMoment(null);
        auraTargetRef.current = {
          preset: HERO_AURA_PRESET,
          opacity: 1.0,
          scrollShift: 0,
          heroFocus: true,
        };
        egoAudio.setAuraIntensity(0.75);
      },
      onEnterBack: () => {
        setActiveMoment(null);
        auraTargetRef.current = {
          preset: HERO_AURA_PRESET,
          opacity: 1.0,
          scrollShift: 0,
          heroFocus: true,
        };
        egoAudio.setAuraIntensity(0.75);
      },
    });

    // Refresh ScrollTrigger measurements once fonts/layout settle
    const refreshTimer = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 350);

    return () => {
      window.clearTimeout(refreshTimer);
      trigger.kill();
    };
  }, []);

  const handleActivateMoment = useCallback((moment: PeakMoment) => {
    const isNewLock = lastActiveIdRef.current !== moment.id;
    lastActiveIdRef.current = moment.id;
    setActiveMoment(moment);
    auraTargetRef.current = {
      preset: moment.shader,
      opacity: 0.56,
      scrollShift: moment.panelSkew === "left" ? -1.45 : 1.45,
      heroFocus: false,
    };
    egoAudio.setAuraIntensity(moment.shader.turbulence);
    if (isNewLock) {
      setFlashTick((n) => n + 1);
      egoAudio.playEgoPulse();
      egoAudio.playImpactHit(0.85 + moment.shader.speed * 0.16);
    }
  }, []);

  const registerScrollTarget = useCallback(
    (id: string, getTargetY: () => number) => {
      scrollTargetsRef.current.set(id, getTargetY);
    },
    []
  );

  const jumpToMoment = useCallback(
    (moment: PeakMoment) => {
      const getter = scrollTargetsRef.current.get(moment.id);
      const targetY = getter ? getter() : null;
      handleActivateMoment(moment);

      if (targetY !== null) {
        window.scrollTo({
          top: targetY,
          behavior: reducedMotion ? "auto" : "smooth",
        });
      } else {
        document.getElementById(moment.id)?.scrollIntoView({
          behavior: reducedMotion ? "auto" : "smooth",
        });
      }
    },
    [handleActivateMoment, reducedMotion]
  );

  const handleEnterFlow = useCallback(() => {
    if (PEAK_MOMENTS[0]) {
      jumpToMoment(PEAK_MOMENTS[0]);
    }
  }, [jumpToMoment]);

  const handleJumpToIndex = useCallback(() => {
    document.getElementById("ego-index")?.scrollIntoView({
      behavior: reducedMotion ? "auto" : "smooth",
    });
  }, [reducedMotion]);

  const handleToggleAudio = useCallback(() => {
    const nextState = egoAudio.toggle();
    setAudioEnabled(nextState);
  }, []);

  return (
    <div className="relative min-h-screen bg-pitch text-manga-white">
      {/* Global subtle halftone grain overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[40] halftone-overlay opacity-[0.12] mix-blend-overlay"
      />

      {/* Custom 0–1.8s Impact Loader */}
      <ImpactLoader reducedMotion={reducedMotion} />

      {/* Persistent Global WebGL Ego Aura Shader */}
      <AuraCanvas
        targetRef={auraTargetRef}
        reducedMotion={reducedMotion}
        isTouchDevice={isTouchDevice}
      />

      {/* Fixed Minimal Editorial HUD */}
      <NavigationHud
        activeLabel={activeMoment ? activeMoment.character : "EGOIST'S CANVAS"}
        activeAccent={activeMoment ? activeMoment.accentColor : "#00D1FF"}
        audioEnabled={audioEnabled}
        onToggleAudio={handleToggleAudio}
        onJumpToIndex={handleJumpToIndex}
      />

      {/* Global Metavision Tactical Pitch HUD + Impact Frame Flash */}
      <MetavisionHud
        activeMoment={activeMoment}
        flashTick={flashTick}
        reducedMotion={reducedMotion}
        onSelectMoment={jumpToMoment}
      />

      <main className="relative z-10">
        {/* Section 00: Hero Canvas */}
        <div ref={heroTriggerRef}>
          <HeroSection
            onEnterFlow={handleEnterFlow}
            isTouchDevice={isTouchDevice}
          />
        </div>

        {/* Sections 01–10: Pinned Scroll-Triggered Peak Moments */}
        <div id="moments-track">
          {PEAK_MOMENTS.map((moment, idx) => (
            <MomentScene
              key={moment.id}
              moment={moment}
              index={idx}
              totalCount={PEAK_MOMENTS.length}
              reducedMotion={reducedMotion}
              isTouchDevice={isTouchDevice}
              onActivate={handleActivateMoment}
              registerScrollTarget={registerScrollTarget}
            />
          ))}
        </div>

        {/* Section 06: Interactive Ego Index */}
        <EgoIndex
          activeMomentId={activeMoment?.id ?? null}
          onSelectMoment={jumpToMoment}
        />
      </main>

      {/* Minimal Fan-Project Disclaimer Footer */}
      <Footer />
    </div>
  );
}
