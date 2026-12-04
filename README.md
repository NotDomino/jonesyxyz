# jonesy.xyz

Personal portfolio and project hub for **NotDomino**, styled as a 2006 HD Remaster of the Xbox 360 Blades Dashboard.

## Features

- **4 Color-Coded Curved Blades:** Profile (Orange), Projects (Green), Lab & Devlog (Purple), and System (Blue).
- **2006 Classic Silver + Carbon Dark Themes:** Defaults to brushed metallic silver with an instant Carbon Dark / System theme toggle in the System blade and Console Guide.
- **Interactive Console Feel:**
  - Synthesized Web Audio API UI sound effects (blade swooshes, focus blips, chimes) with mute toggle.
  - Keyboard (`ArrowLeft`/`ArrowRight`, `Q`/`E`, `ArrowUp`/`ArrowDown`, `Enter`, `Esc`, `G`) and live **Gamepad API** controller navigation (`LB`/`RB`, D-Pad, `A`, `B`, Guide).
  - Slide-over **Console Guide** and **Project Dossier** dialogs built on native `<dialog>`.
  - Unlockable **Achievement** toasts (`100G` total) persisted in `localStorage`.
- **Live BMO Status Signal:** Cloudflare Pages Function (`functions/api/bmo-status.ts`) queries `https://bmo.jonesy.xyz/api/status` with a 3-second timeout and 30-second edge cache.

## Local Development

```bash
npm install
npm run dev
```

## Build & Test

```bash
npm run build
npm run test:unit
npm run test:e2e
```

## Adding Projects or Devlog Notes

- Edit `src/data/projects.ts` to add or update builds (swap `coverImage` to any asset under `public/media/` to replace stylized cover art with a real screenshot).
- Edit `src/data/devlog.ts` to append new Lab & Devlog updates.

## Cloudflare Pages Deployment

1. In Cloudflare Dashboard -> **Workers & Pages** -> **Create** -> **Pages** -> **Connect to Git**, select `NotDomino/jonesyxyz`.
2. Set:
   - **Production branch:** `main`
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
3. Attach the custom domain `jonesy.xyz`. Cloudflare Pages automatically compiles `functions/api/bmo-status.ts` alongside `dist/`.
