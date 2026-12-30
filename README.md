<!-- Header Banner -->
<p align="center">
  <img src="https://capsule-render.vercel.app/api?type=waving&color=0:10243f,50:ffb000,100:ff5d73&height=240§ion=header&text=2026%20Wrapped&fontSize=64&fontColor=fff8ec&animation=fadeIn&fontAlignY=35&desc=Interactive%20Story%20Deck%20%E2%80%A2%202027%20Vision%20Card%20%E2%80%A2%20Wish%20Wall&descAlignY=65&descSize=18" alt="2026 Wrapped Header Banner" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Frontend-HTML5%20%7C%20CSS3%20%7C%20Vanilla%20JS-ffb000?style=for-the-badge" alt="Frontend" />
  <img src="https://img.shields.io/badge/Backend-Vercel%20Serverless-000000?style=for-the-badge&logo=vercel" alt="Vercel" />
  <img src="https://img.shields.io/badge/Database-Neon%20Postgres-2ee6c5?style=for-the-badge&logo=postgresql&logoColor=14121f" alt="Neon Postgres" />
</p>

## About the Project

**2026 Wrapped + 2027 Vision Card** is an interactive, single-page web application that lets users reflect on their year, watch an animated story recap, generate a downloadable **1080×1920 PNG Vision Card** for 2027, and leave a wish on a live **2027 Wish Wall** backed by Neon PostgreSQL.

## Features

- **Interactive Constellation Sky & Fireworks:** Real-time HTML5 `<canvas>` background with pointer-reactive particles and tap-to-burst confetti fireworks.
- **Live 2027 Countdown & World Clock:** Counts down to New Year 2027 with live times for Auckland, Tokyo, Delhi, London, and New York.
- **6 Dynamic Color Themes:** Switch between *Marigold*, *Peacock*, *Lotus*, *Monsoon*, *Firework*, and *Neon*—updating the UI, sky, and generated card instantly.
- **Modular 3D-Tilt Story Deck:** Animated Wrapped slides featuring letter-drop typography, progress bars, stat charts, tilted highlight stickers, and a spinning vinyl disc.
- **1080×1920 Vision Card Generator:** Draws radial glow clouds, a rotated petal mandala, confetti stars, personality badge, year score, and goal panels directly on Canvas with one-click PNG download and Web Share Sheet support.
- **Web Audio Sound Effects:** Lightweight synthesized sound effects with a mute/unmute toggle (no external MP3 files).
- **2027 Wish Wall & Live Counter:** Serverless API routes connected to Neon Postgres to track total cards created and persist user wishes.

## Project Structure

```text
wrapped-2026/
├── api/
│   ├── stats.js           # GET/POST live card counter
│   ├── wishes.js          # GET/POST wishes
│   └── wishes-delete.js   # Admin delete endpoint (protected by ADMIN_KEY)
├── css/
│   ├── base.css           # Layout, themes, typography, buttons
│   └── animation.css      # Story deck, stickers, vinyl & glow animations
├── js/
│   ├── api.js             # Frontend fetch helpers for Vercel API routes
│   ├── app.js             # Main app controller & Wish Wall wiring
│   ├── card.js            # 1080×1920 Canvas Vision Card generator
│   ├── effects.js         # Sky, fireworks, audio manager & countdown
│   ├── quiz.js            # Questions, themes, stats & localStorage state
│   ├── share.js           # Mobile Web Share API & social links
│   └── slides.js          # Animated story deck controller
├── sql/
│   └── schema.sql         # Neon Postgres table definitions
└── index.html             # Single-page entry point
```

## Setup & Deployment

1. **Database (Neon):**
   - Create a project on [Neon](https://neon.tech/).
   - Open **Postgres database → SQL Editor**, paste the contents of `sql/schema.sql`, and click **Run**.
   - Copy your Postgres connection string (`postgresql://...`).

2. **Environment Variables (Vercel):**
   Add the following in **Settings → Environment Variables**:
   - `DATABASE_URL` — your Neon Postgres connection string.
   - `ADMIN_KEY` — a secret key for admin endpoints.

3. **Deploy:**
   - Import the repository into [Vercel](https://vercel.com/) with Framework Preset set to **Other** and Root Directory `./`.
   - Click **Deploy**. Every push to `main` redeploys automatically.

## Tech Stack

- **UI & Graphics:** HTML5 Canvas (`#sky`, `#fx`, `#cv`), CSS3, Web Animations API, Web Audio API
- **JavaScript:** ES Modules (`type="module"`) with null-safe DOM guards and `prefers-reduced-motion` support
- **Hosting & API:** Vercel Serverless Functions
- **Database:** Neon (Serverless PostgreSQL)

## Credits

Built by [Kanak0091](https://github.com/Kanak0091) — December 2026.

<!-- Footer Banner -->
<p align="center">
  <img src="https://capsule-render.vercel.app/api?type=waving&color=0:ff5d73,50:ffb000,100:10243f&height=120§ion=footer&text=Made%20by%20Kanak0091%20%E2%80%A2%20December%202026&fontSize=20&fontColor=fff8ec&fontAlignY=60" alt="2026 Wrapped Footer Banner" />
</p>