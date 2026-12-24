# BLUE LOCK // PEAK MOMENTS

An interactive, high-contrast monochrome manga tribute to *Blue Lock*, built with **Next.js (App Router)**, **Three.js / React Three Fiber**, **custom GLSL shaders**, and **GSAP ScrollTrigger**. Designed as Phase 1 of a modular web experience ready to mount a playable 3D soccer arena at `/play` in Phase 2.

https://nathan00yiu.github.io/BlueLock_project/

---

## Highlights

- **Custom Impact Loader (0–1.8s):** Blue Lock pentagon + Metavision eye reticle lock-in, halftone speed-line flash, and diagonal blade slice reveal.
- **Interactive WebGL Ego Aura (`src/shaders/auraParticles.ts`):** 20,000 additive-blended WebGL points (scaled cleanly for touch & reduced motion) running GPU 3D simplex curl-noise turbulence with CPU spring-damped radial cursor repulsion (`stiffness: 0.08`, `damping: 0.88`). Smoothly morphs color, vortex speed, and turbulence as you scroll across all 12 characters.
- **12 Pinned Manga Moments (`src/data/moments.ts`):** Authentic monochrome *Blue Lock* manga spreads paired with selectively illuminated 16:9 aura edits (`public/panels/edited/`) and untouched raw scans (`public/panels/`).
- **Direct Panel Animations (`src/components/MomentScene.tsx`):**
  - Scroll-driven Ken Burns zoom (`1.0 → 1.08`) & focal directional pan + 150ms impact punch (micro-shake & chromatic-aberration snap).
  - Smooth rAF-damped 3D perspective pointer tilt (`±5°`) with specular glare sweep and cursor-reactive halftone reveal mask exposing glowing speed lines.
  - Continuous `mix-blend-screen` breathing aura pulse synced to each striker's signature hex color.
  - Interactive **`AURA EDIT` / `RAW ORIGINAL`** diagonal manga-slash wipe toggle on every panel.
- **Signature Blue Lock Scroll FX (`src/components/ScrollFXLayer.tsx` & `MetavisionHud.tsx`):**
  - Live **Metavision Pitch HUD** coordinate readout, 12-node edge telemetry rail, and gated monochrome impact frame flash.
  - Custom per-character scroll-progress & velocity effects that animate only while in view for locked 60fps performance.
- **Opt-In Procedural Audio Engine (`src/lib/audio.ts`):** Synthesized Web Audio API night-stadium crowd hum, sub-bass ego pulse, and kinetic manga-slash SFX (OFF by default), with opt-in support for custom MP3 files.
- **Accessibility & Performance:** Respects `prefers-reduced-motion`, adapts cleanly for coarse-pointer touch devices, pauses off-screen WebGL/FX work, and lazy-loads moments 3–12.

---

## 12-Character Roster

| # | Striker | Signature Moment | Accent | Scroll FX |
| :-: | :--- | :--- | :---: | :--- |
| **01** | **Isagi Yoichi** | Metavision / Two-Gun Volley | `#00D1FF` | Interlocking cyan puzzle pieces & eye-reticle sweep |
| **02** | **Rin Itoshi** | Flow State / Destroyer | `#00FFA3` | Snapping puppet strings dissolving into teal vortex streaks |
| **03** | **Shidou Ryusei** | U-20 Big Bang Drive | `#FF1E56` | Explosive crimson wing-shaped speed lines |
| **04** | **Nagi Seishiro** | Five-Shot Fake Volley | `#A8D8FF` | Zero-gravity icy orbs & phantom skull silhouette |
| **05** | **Barou Shoei** | The King's Awakening | `#B026FF` | Velocity-reactive jagged dark-violet lightning arcs |
| **06** | **Michael Kaiser** | Kaiser Impact / Beinschuss | `#2979FF` | Blue-rose thorn vines shattering into blue & gold glass shards |
| **07** | **Meguru Bachira** | The Monster's Dribble | `#FFD600` | Chaotic sketchy yellow & monochrome ink tendrils |
| **08** | **Sae Itoshi** | Beautiful Destruction | `#FF2A6D` | Geometric pass-trajectory vectors & golden-ratio arcs |
| **09** | **Hyoma Chigiri** | 44° Panther Snipe | `#FF3B5C` | High-velocity horizontal scarlet motion-blur streaks |
| **10** | **Oliver Aiku** | Final Wall / Serpent Defense | `#10B981` | Emerald digital lock-on brackets & serpent-scale hex grid |
| **11** | **Rensuke Kunigami** | Wild Card / Left-Footed Knuckle | `#FF6B00` | Heavy ember-orange shockwave rings & rising furnace embers |
| **12** | **Reo Mikage** | Chameleon Copy / 99% Sync | `#C084FC` | Prismatic double-exposure frames & shifting wireframe scanlines |

---

## Tech Stack

- **Framework:** Next.js 15 (App Router), React 19, TypeScript 5
- **Styling:** Tailwind CSS 3 (`Barlow Condensed` + `JetBrains Mono`)
- **3D & Shaders:** Three.js, React Three Fiber, custom GLSL vertex/fragment shaders
- **Scroll Choreography:** GSAP 3 + ScrollTrigger (`gsap.matchMedia()` responsive desktop pinning & mobile scroll flow)
- **Audio:** Procedural Web Audio API (with optional custom MP3 override)

---

## Project Structure

```text
├── public/
│   └── panels/                  # Untouched official manga panels (12 files)
│       └── edited/              # 16:9 selectively aura-accented manga edits (12 files)
├── src/
│   ├── app/
│   │   ├── globals.css          # Halftone overlays, angled clip-paths, slash & tilt animations
│   │   ├── layout.tsx           # Typography, pitch-black theme & metadata
│   │   ├── page.tsx             # Phase 1 landing entry
│   │   └── play/page.tsx        # Modular Phase 2 3D Arena route stub
│   ├── components/
│   │   ├── AuraCanvas.tsx       # Persistent R3F WebGL ego particle field
│   │   ├── EgoIndex.tsx         # 3x4 interactive 12-character archive & direct scene jump
│   │   ├── Footer.tsx           # Non-commercial fan-project attribution footer
│   │   ├── HeroSection.tsx      # "The Egoist's Canvas" full-viewport hero
│   │   ├── ImpactLoader.tsx     # 0–1.8s pentagon reticle & diagonal slice entrance
│   │   ├── MetavisionHud.tsx    # Live pitch-grid HUD, 12-node rail & impact flash
│   │   ├── MomentScene.tsx      # Pinned GSAP moment scene + 3D tilt, Ken Burns & slash wipe
│   │   ├── NavigationHud.tsx    # Top bar with live aura readout, audio toggle & /play link
│   │   ├── PeakMomentsExperience.tsx
│   │   ├── ProceduralPanelFallback.tsx
│   │   └── ScrollFXLayer.tsx    # 12 character-specific scroll-progress FX overlays
│   ├── data/
│   │   └── moments.ts           # Single source of truth for all 12 striker presets
│   ├── lib/
│   │   └── audio.ts             # Opt-in procedural Web Audio API soundscape
│   └── shaders/
│       └── auraParticles.ts     # Custom GLSL 3D curl-noise + diamond spark shaders
└── .github/workflows/ci.yml     # Automated TypeScript + Next.js production build CI
```

---

## Getting Started

### Prerequisites

- Node.js `>= 20` (tested on Node 22/26)
- npm `>= 10`

### Installation & Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start the local Next.js development server on port `3000` |
| `npm run typecheck` | Run strict TypeScript validation (`tsc --noEmit`) |
| `npm run build` | Build the optimized production bundle |
| `npm run start` | Serve the production build |
| `npm run lint` | Run Next.js ESLint checks |

### Optional Custom Audio Files

By default, audio uses the zero-dependency procedural Web Audio API synth (`AUDIO: OFF` until toggled). To use custom audio tracks instead:

1. Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_ENABLE_CUSTOM_AUDIO=true`.
2. Add your audio files to `public/audio/`:
   - `public/audio/stadium-ambience.mp3`
   - `public/audio/ego-pulse.mp3`
   - `public/audio/sfx-impact.mp3`

---

## Roadmap

- [x] **Phase 1:** Interactive monochrome manga archive with 12 strikers, custom GLSL particle auras, pinned GSAP scroll choreography, per-character Scroll FX, and direct panel animations.
- [ ] **Phase 2 (`/play`):** Playable 3D WebGL striker arena mounted on `src/app/play/page.tsx`, reusing `src/shaders/auraParticles.ts` and striker presets from `src/data/moments.ts`.

---

## Disclaimer & Credits

This is a **non-commercial fan tribute project** created for interactive WebGL, GLSL shader, and editorial motion study.

*Blue Lock* is written by **Muneyuki Kaneshiro** and illustrated by **Yusuke Nomura**, published by **Kodansha**. All original characters, manga panels, story arcs, and trademarks belong to their respective copyright holders.

## License

Original source code in this repository is licensed under the [MIT License](./LICENSE). Third-party manga artwork remains the intellectual property of its respective copyright owners.
