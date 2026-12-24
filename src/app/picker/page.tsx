"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  CANDIDATE_GROUPS,
  type CandidatePanelItem,
  type CharacterCandidateGroup,
} from "@/data/candidatesManifest";

const STORAGE_KEY = "bluelock_12char_picker_v1";
const ORDINALS = ["1st", "2nd", "3rd", "4th", "5th"] as const;

type SelectionMap = Record<string, string[]>;

function buildEmptySelections(): SelectionMap {
  const init: SelectionMap = {};
  for (const g of CANDIDATE_GROUPS) {
    init[g.slug] = [];
  }
  return init;
}

export default function PanelPickerPage() {
  const [activeSlug, setActiveSlug] = useState<string>(
    CANDIDATE_GROUPS[0]?.slug ?? "isagi"
  );
  const [selected, setSelected] = useState<SelectionMap>(buildEmptySelections);
  const [copied, setCopied] = useState(false);
  const [preview, setPreview] = useState<{
    group: CharacterCandidateGroup;
    item: CandidatePanelItem;
  } | null>(null);

  // Restore saved picks from localStorage if available
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as SelectionMap;
        setSelected((prev) => ({ ...prev, ...parsed }));
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  // Persist picks to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(selected));
    } catch {
      // Ignore storage errors
    }
  }, [selected]);

  // Close lightbox on Escape
  useEffect(() => {
    if (!preview) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPreview(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [preview]);

  const activeGroup =
    CANDIDATE_GROUPS.find((g) => g.slug === activeSlug) ?? CANDIDATE_GROUPS[0];
  const activeIdx = CANDIDATE_GROUPS.findIndex((g) => g.slug === activeGroup?.slug);
  const activePicks = selected[activeGroup?.slug ?? ""] ?? [];

  const togglePick = (slug: string, num: string) => {
    setSelected((prev) => {
      const current = prev[slug] ?? [];
      if (current.includes(num)) {
        return { ...prev, [slug]: current.filter((n) => n !== num) };
      }
      if (current.length >= 5) {
        return prev;
      }
      return { ...prev, [slug]: [...current, num] };
    });
    setCopied(false);
  };

  const clearCharacter = (slug: string) => {
    setSelected((prev) => ({ ...prev, [slug]: [] }));
    setCopied(false);
  };

  const clearAll = () => {
    setSelected(buildEmptySelections());
    setCopied(false);
  };

  const summaryText = useMemo(() => {
    return CANDIDATE_GROUPS.map((g) => {
      const picks = selected[g.slug] ?? [];
      return `${g.slug}: ${picks.length > 0 ? picks.join(", ") : "(none)"}`;
    }).join("\n");
  }, [selected]);

  const completedCharacters = useMemo(() => {
    return CANDIDATE_GROUPS.filter((g) => (selected[g.slug]?.length ?? 0) === 5).length;
  }, [selected]);

  const totalPicked = useMemo(() => {
    return CANDIDATE_GROUPS.reduce(
      (sum, g) => sum + (selected[g.slug]?.length ?? 0),
      0
    );
  }, [selected]);

  const handleCopyAll = async () => {
    try {
      await navigator.clipboard.writeText(summaryText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      window.prompt("Copy all 12 character selections:", summaryText);
    }
  };

  const goRelativeTab = (delta: number) => {
    const len = CANDIDATE_GROUPS.length;
    const next = CANDIDATE_GROUPS[(activeIdx + delta + len) % len];
    if (next) setActiveSlug(next.slug);
  };

  if (!activeGroup) return null;

  return (
    <div className="min-h-screen bg-pitch text-manga-white pb-28">
      {/* Sticky Top Header + 12-Character Tab Bar */}
      <header className="sticky top-0 z-40 border-b border-manga-white/15 bg-pitch/95 backdrop-blur-md px-4 md:px-8 py-3.5">
        <div className="max-w-[1480px] mx-auto space-y-3">
          {/* Top Row: Title + Overall Progress */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3.5">
              <Link
                href="/"
                className="font-mono text-[11px] tracking-[0.2em] uppercase text-manga-white/60 hover:text-ego-cyan transition-colors"
              >
                &larr; SITE
              </Link>
              <span className="h-4 w-[1px] bg-manga-white/20" />
              <h1 className="font-impact text-2xl md:text-3xl font-black uppercase tracking-wide">
                BLUE LOCK // 12-CHARACTER PANEL CURATION PICKER
              </h1>
            </div>

            <div className="flex items-center gap-3 font-mono text-[11px] tracking-[0.16em] uppercase">
              <span className="px-2.5 py-1 border border-manga-white/20 text-manga-white/80">
                COMPLETE: <strong className="text-[#10B981]">{completedCharacters}/12</strong>
              </span>
              <span className="px-2.5 py-1 border border-manga-white/20 text-manga-white/80">
                PANELS: <strong className="text-ego-cyan">{totalPicked}/60</strong>
              </span>
              {totalPicked > 0 && (
                <button
                  type="button"
                  onClick={clearAll}
                  className="px-2.5 py-1 border border-manga-white/20 text-manga-white/55 hover:text-manga-white hover:border-manga-white transition-colors cursor-pointer"
                >
                  RESET ALL
                </button>
              )}
            </div>
          </div>

          {/* 12-Character Tab Bar (Only Active Character Renders Below) */}
          <nav
            aria-label="12 character picker tabs"
            className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 xl:grid-cols-12 gap-1.5"
          >
            {CANDIDATE_GROUPS.map((g, idx) => {
              const count = selected[g.slug]?.length ?? 0;
              const isDone = count === 5;
              const isActive = g.slug === activeGroup.slug;
              return (
                <button
                  key={g.slug}
                  type="button"
                  onClick={() => setActiveSlug(g.slug)}
                  className="relative flex flex-col items-start px-2.5 py-1.5 border text-left transition-all cursor-pointer"
                  style={{
                    borderColor: isActive
                      ? g.accent
                      : isDone
                      ? "#10B981"
                      : "rgba(245,245,245,0.15)",
                    backgroundColor: isActive
                      ? `rgba(${g.accentRgb}, 0.14)`
                      : isDone
                      ? "rgba(16, 185, 129, 0.08)"
                      : "rgba(5, 5, 7, 0.9)",
                  }}
                >
                  <span className="font-mono text-[9px] tracking-[0.14em] uppercase text-manga-white/50">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <span className="font-impact text-sm md:text-base font-extrabold uppercase tracking-wide leading-tight truncate w-full">
                    {g.slug}
                  </span>
                  <span
                    className="mt-0.5 font-mono text-[10px] font-bold tracking-[0.12em]"
                    style={{
                      color: isDone
                        ? "#10B981"
                        : isActive
                        ? g.accent
                        : "rgba(245,245,245,0.6)",
                    }}
                  >
                    ({count}/5){isDone ? " ✓" : ""}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Active Character 2x5 Candidate Grid */}
      <main className="max-w-[1480px] mx-auto px-4 md:px-8 pt-6">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-manga-white/15 pb-3.5 mb-5">
          <div className="flex flex-wrap items-center gap-3">
            <span
              className="inline-block w-3.5 h-3.5"
              style={{
                backgroundColor: activeGroup.accent,
                boxShadow: `0 0 14px ${activeGroup.accent}`,
              }}
            />
            <h2 className="font-impact text-4xl md:text-5xl font-black uppercase tracking-tight">
              {activeGroup.name}
            </h2>
            <span
              className="font-mono text-xs tracking-[0.18em] uppercase px-2.5 py-0.5 border font-bold"
              style={{
                borderColor: activePicks.length === 5 ? "#10B981" : activeGroup.accent,
                color: activePicks.length === 5 ? "#10B981" : activeGroup.accent,
              }}
            >
              {activePicks.length} / 5 SELECTED · {activeGroup.items.length} CANDIDATES
            </span>
          </div>

          <div className="flex items-center gap-2 font-mono text-[11px] tracking-[0.16em] uppercase">
            {activePicks.length > 0 && (
              <button
                type="button"
                onClick={() => clearCharacter(activeGroup.slug)}
                className="px-3 py-1.5 border border-manga-white/25 text-manga-white/70 hover:text-manga-white hover:border-manga-white cursor-pointer"
              >
                CLEAR {activeGroup.slug.toUpperCase()}
              </button>
            )}
            <button
              type="button"
              onClick={() => goRelativeTab(-1)}
              className="px-3 py-1.5 border border-manga-white/25 hover:border-manga-white text-manga-white/85 cursor-pointer"
            >
              &larr; PREV
            </button>
            <button
              type="button"
              onClick={() => goRelativeTab(1)}
              className="px-3 py-1.5 border border-manga-white/25 hover:border-manga-white text-manga-white/85 cursor-pointer"
            >
              NEXT &rarr;
            </button>
          </div>
        </div>

        {/* 2x5 Numbered Grid (#01–#10) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {activeGroup.items.map((item) => {
            const orderIdx = activePicks.indexOf(item.num);
            const isPicked = orderIdx !== -1;
            const isMaxed = !isPicked && activePicks.length >= 5;

            return (
              <div
                key={`${activeGroup.slug}-${item.num}`}
                onClick={() => togglePick(activeGroup.slug, item.num)}
                onDoubleClick={() => setPreview({ group: activeGroup, item })}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    togglePick(activeGroup.slug, item.num);
                  }
                }}
                className={`group relative border bg-pitch/95 transition-all select-none ${
                  isMaxed
                    ? "opacity-45 cursor-not-allowed"
                    : "cursor-pointer hover:-translate-y-0.5"
                }`}
                style={{
                  borderColor: isPicked
                    ? activeGroup.accent
                    : "rgba(245,245,245,0.18)",
                  boxShadow: isPicked
                    ? `0 0 22px rgba(${activeGroup.accentRgb}, 0.34)`
                    : "none",
                }}
              >
                {/* Top Accent Strip */}
                <div
                  className="h-1 w-full transition-opacity"
                  style={{
                    backgroundColor: activeGroup.accent,
                    opacity: isPicked ? 1 : 0.16,
                  }}
                />

                {/* Candidate Image */}
                <div className="relative aspect-[16/10] w-full bg-[#0a0a0e] overflow-hidden border-b border-manga-white/10">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.src}
                    alt={`${activeGroup.name} candidate #${item.num} — ${item.scene}`}
                    className="w-full h-full object-contain bg-[#0a0a0e]"
                  />

                  <span className="absolute top-2 left-2 px-2 py-0.5 bg-pitch/90 border border-manga-white/25 font-mono text-xs font-bold text-manga-white">
                    #{item.num}
                  </span>

                  {isPicked && (
                    <span
                      className="absolute top-2 right-2 px-2 py-0.5 font-mono text-[11px] font-bold text-pitch uppercase"
                      style={{ backgroundColor: activeGroup.accent }}
                    >
                      {ORDINALS[orderIdx]}
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setPreview({ group: activeGroup, item });
                    }}
                    className="absolute bottom-2 right-2 px-2 py-0.5 bg-pitch/90 border border-manga-white/30 hover:border-manga-white font-mono text-[10px] tracking-[0.14em] uppercase text-manga-white/85 cursor-pointer"
                  >
                    ZOOM
                  </button>
                </div>

                {/* Metadata */}
                <div className="p-3 space-y-1">
                  <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.14em] uppercase">
                    <span style={{ color: activeGroup.accent }}>{item.chapter}</span>
                    <span className="text-manga-white/55">{item.resolution}</span>
                  </div>
                  <p className="font-mono text-xs text-manga-white/90 leading-snug">
                    {item.scene}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </main>

      {/* Floating Bottom-Right "Copy All Selections" Action Bar */}
      <div className="fixed bottom-5 right-5 z-40 flex items-center gap-3">
        <div className="hidden md:block px-3.5 py-2 border border-manga-white/20 bg-pitch/92 backdrop-blur-md font-mono text-[11px] text-manga-white/75">
          {activeGroup.slug}:{" "}
          <span style={{ color: activeGroup.accent }} className="font-bold">
            {activePicks.length > 0 ? activePicks.join(", ") : "(pick up to 5)"}
          </span>
        </div>

        <button
          type="button"
          onClick={handleCopyAll}
          className="manga-cut-badge px-5 py-3 bg-ego-cyan text-pitch font-mono text-xs font-bold tracking-[0.18em] uppercase shadow-[0_0_28px_rgba(0,209,255,0.45)] hover:bg-manga-white transition-colors cursor-pointer"
        >
          {copied
            ? "COPIED ALL 12 CHARACTERS!"
            : `COPY ALL SELECTIONS (${totalPicked}/60)`}
        </button>
      </div>

      {/* Full-Resolution Lightbox Preview Modal */}
      {preview && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setPreview(null)}
          className="fixed inset-0 z-50 bg-pitch/92 backdrop-blur-sm flex items-center justify-center p-4 md:p-10 cursor-zoom-out"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-5xl w-full border bg-pitch p-4 cursor-default"
            style={{ borderColor: preview.group.accent }}
          >
            <div className="flex items-center justify-between gap-4 pb-3 mb-3 border-b border-manga-white/15 font-mono text-xs">
              <div>
                <span className="font-bold" style={{ color: preview.group.accent }}>
                  {preview.group.name.toUpperCase()} #{preview.item.num}
                </span>
                <span className="text-manga-white/40 mx-2">{"//"}</span>
                <span className="text-manga-white">{preview.item.scene}</span>
                <span className="text-manga-white/50 ml-3">
                  ({preview.item.chapter} · {preview.item.resolution})
                </span>
              </div>
              <button
                type="button"
                onClick={() => setPreview(null)}
                className="px-3 py-1 border border-manga-white/30 hover:border-manga-white text-manga-white uppercase cursor-pointer"
              >
                CLOSE [ESC]
              </button>
            </div>
            <div className="max-h-[78vh] overflow-auto flex items-center justify-center bg-[#0a0a0e]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={preview.item.src}
                alt={preview.item.scene}
                className="max-h-[76vh] w-auto object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
