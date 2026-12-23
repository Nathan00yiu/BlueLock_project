# Contributing to BLUE LOCK // PEAK MOMENTS

Thank you for your interest in contributing to this non-commercial fan tribute!

## Local Setup

```bash
npm install
npm run dev
```

Before opening a pull request, verify TypeScript types and the production build:

```bash
npm run typecheck
npm run build
```

## Adding or Editing a Character Moment

1. **Manga Artwork:**
   - Place the untouched official manga panel in `public/panels/<id>.png` (or `.jpg`).
   - Place the cleaned 16:9 selectively aura-accented edit in `public/panels/edited/<id>.png`.
2. **Data Entry:**
   - Add the character preset (hex accent, shader parameters, `panTarget`, stats, and image paths) in `src/data/moments.ts`.
3. **Scroll Effect:**
   - Add the matching `fxType` handler in `src/components/ScrollFXLayer.tsx`.
   - Keep animations GPU-composited (`transform`, `opacity`, `stroke-dashoffset`) driven by `--p`, `--peak`, `--climax`, and `--v` CSS custom properties with zero per-frame React re-renders.
   - Ensure full `prefers-reduced-motion` support and clean touch-device behavior.

## Phase 2 (`/play`) Contributions

All future 3D gameplay logic should live under `src/app/play/` (and dedicated `src/game/` modules) so the Phase 1 archive experience remains decoupled and lightweight.
