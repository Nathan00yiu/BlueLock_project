import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "ARENA [SOON] // BLUE LOCK",
  description:
    "Phase 2 mount point for the playable 3D Blue Lock egoist soccer arena.",
};

/**
 * Modular Phase 2 Route Mount Stub (`/play`).
 * Designed so the interactive 3D R3F soccer gameplay canvas, striker physics,
 * and camera rig can be mounted here without refactoring the Phase 1 landing experience.
 */
export default function PlayArenaStubPage() {
  return (
    <main className="relative min-h-screen bg-pitch text-manga-white flex flex-col items-center justify-center px-6 py-16 overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 halftone-overlay opacity-20"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 speed-lines-bg opacity-50"
      />

      <div className="relative z-10 max-w-xl w-full border border-manga-white/20 bg-pitch/90 p-8 md:p-12">
        <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.26em] uppercase text-ego-cyan mb-6">
          <span>PHASE 02 // ROUTE MODULE</span>
          <span className="px-2 py-0.5 border border-dashed border-ego-cyan/60">
            STATUS: LOCKED
          </span>
        </div>

        <h1 className="font-impact text-6xl md:text-7xl font-black uppercase tracking-[-0.02em] text-manga-white">
          EGO ARENA
        </h1>
        <p className="mt-4 font-mono text-xs md:text-sm leading-relaxed text-manga-white/65">
          This dedicated <code className="text-ego-cyan">/play</code> route is
          reserved for Phase 2: the playable 3D WebGL striker pitch reusing the
          GLSL ego aura shaders from{" "}
          <code className="text-manga-white/90">src/shaders/</code> and striker
          presets from <code className="text-manga-white/90">src/data/moments.ts</code>.
        </p>

        <div className="mt-8 pt-6 border-t border-manga-white/15 flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/"
            className="manga-cut-badge inline-flex items-center gap-2 px-5 py-2.5 bg-ego-cyan text-pitch font-mono text-xs font-bold tracking-[0.2em] uppercase hover:bg-manga-white transition-colors"
          >
            &larr; RETURN TO PEAK MOMENTS
          </Link>
          <span className="font-mono text-[10px] tracking-[0.22em] uppercase text-manga-white/40">
            R3F // READY TO MOUNT
          </span>
        </div>
      </div>
    </main>
  );
}
