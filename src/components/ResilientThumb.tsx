"use client";

import React, { useEffect, useRef, useState } from "react";
import { toLegacyPngFallback, withRetryParam } from "@/lib/imageLoading";

interface ResilientThumbProps {
  src: string;
  fallbackSrc?: string;
  alt: string;
  className?: string;
  /** When false, defers mounting <img> until this element is within rootMargin of viewport */
  eager?: boolean;
  accentColor?: string;
  placeholderLabel?: string;
}

const MAX_RETRIES_PER_URL = 2;

export default function ResilientThumb({
  src,
  fallbackSrc,
  alt,
  className = "",
  eager = false,
  accentColor = "#00D1FF",
  placeholderLabel,
}: ResilientThumbProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const retryTimerRef = useRef<number | null>(null);

  const [inRange, setInRange] = useState(eager);
  const [urlIndex, setUrlIndex] = useState(0);
  const [retryCount, setRetryCount] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  // Build ordered unique candidate URLs: primary -> legacy PNG of primary -> fallbackSrc -> legacy PNG of fallbackSrc
  const candidates = React.useMemo(() => {
    const list: string[] = [];
    const pushUnique = (u?: string | null) => {
      if (u && !list.includes(u)) list.push(u);
    };
    pushUnique(src);
    pushUnique(toLegacyPngFallback(src));
    pushUnique(fallbackSrc);
    if (fallbackSrc) pushUnique(toLegacyPngFallback(fallbackSrc));
    return list;
  }, [src, fallbackSrc]);

  // Observe proximity independently of GSAP/browser lazy-loading quirks
  useEffect(() => {
    if (eager || inRange) return;
    const node = hostRef.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      setInRange(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInRange(true);
          observer.disconnect();
        }
      },
      { rootMargin: "650px 0px" }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [eager, inRange]);

  // Reset state if src prop changes
  useEffect(() => {
    if (retryTimerRef.current) {
      window.clearTimeout(retryTimerRef.current);
      retryTimerRef.current = null;
    }
    setUrlIndex(0);
    setRetryCount(0);
    setLoaded(false);
    setFailed(false);
  }, [src]);

  // Cleanup pending retry timers on unmount
  useEffect(() => {
    return () => {
      if (retryTimerRef.current) window.clearTimeout(retryTimerRef.current);
    };
  }, []);

  // Auto-recover if connection comes back online after a failure
  useEffect(() => {
    if (!failed) return;
    const handleOnline = () => {
      setUrlIndex(0);
      setRetryCount(0);
      setLoaded(false);
      setFailed(false);
    };
    window.addEventListener("online", handleOnline);
    return () => window.removeEventListener("online", handleOnline);
  }, [failed]);

  const baseUrl = candidates[urlIndex] ?? "";
  const activeUrl = baseUrl ? withRetryParam(baseUrl, retryCount) : "";

  // Catch images already resolved from browser cache before React attached onLoad
  useEffect(() => {
    if (!inRange || !activeUrl || failed) return;
    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth > 0) {
      setLoaded(true);
    }
  }, [inRange, activeUrl, failed]);

  const handleError = () => {
    if (retryTimerRef.current) {
      window.clearTimeout(retryTimerRef.current);
      retryTimerRef.current = null;
    }

    if (retryCount < MAX_RETRIES_PER_URL) {
      const nextAttempt = retryCount + 1;
      retryTimerRef.current = window.setTimeout(() => {
        setRetryCount(nextAttempt);
      }, 900 * nextAttempt);
      return;
    }

    if (urlIndex + 1 < candidates.length) {
      setUrlIndex((idx) => idx + 1);
      setRetryCount(0);
      return;
    }

    setFailed(true);
  };

  return (
    <div ref={hostRef} className="relative w-full h-full bg-pitch overflow-hidden">
      {/* Subtle dark halftone shimmer while loading or if offline */}
      {!loaded && (
        <div
          aria-hidden="true"
          className="absolute inset-0 halftone-overlay opacity-45 flex items-center justify-center"
        >
          {!failed && inRange && (
            <span
              className="w-4 h-[2px] animate-pulse"
              style={{ backgroundColor: accentColor, opacity: 0.6 }}
            />
          )}
          {failed && placeholderLabel && (
            <span className="font-mono text-[8px] tracking-[0.18em] text-manga-white/35">
              {placeholderLabel}
            </span>
          )}
        </div>
      )}

      {inRange && activeUrl && !failed && (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          key={activeUrl}
          ref={imgRef}
          src={activeUrl}
          alt={alt}
          loading="eager"
          decoding="async"
          onLoad={() => setLoaded(true)}
          onError={handleError}
          className={`${className} ${
            loaded ? "" : "opacity-0"
          }`}
        />
      )}
    </div>
  );
}
