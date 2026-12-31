"use client";

import React from "react";

export default function Footer() {
  return (
    <footer className="relative z-10 w-full border-t border-manga-white/15 bg-pitch px-5 md:px-10 py-10">
      <div className="max-w-[1380px] mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2.5">
            <span className="w-2 h-2 bg-ego-cyan shadow-[0_0_8px_#00D1FF]" />
            <span className="font-impact text-xl uppercase tracking-wider text-manga-white font-extrabold">
              BLUE LOCK // PEAK MOMENTS
            </span>
          </div>
          <p className="font-mono text-[11px] leading-relaxed text-manga-white/50 max-w-2xl">
            Non-commercial fan tribute project built for interactive WebGL and
            editorial motion study.{" "}
            <span className="text-manga-white/75">Blue Lock</span> is created by{" "}
            <span className="text-manga-white/80">Muneyuki Kaneshiro</span> and
            illustrated by{" "}
            <span className="text-manga-white/80">Yusuke Nomura</span> (Kodansha).
            All original characters, story arcs, and concepts belong to their
            respective copyright holders.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 font-mono text-[10px] tracking-[0.22em] uppercase text-manga-white/45 shrink-0">
          <span>PHASE 01 // ARCHIVE</span>
          <span className="text-manga-white/20">|</span>
          <a
            href="https://nathan00yiu.github.io/BlueLock_project_playarena/"
            className="text-manga-white/60 hover:text-ego-cyan transition-colors"
          >
            PHASE 02 // PLAY ARENA
          </a>
        </div>
      </div>
    </footer>
  );
}
