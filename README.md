<!-- Header Banner -->
<p align="center">
  <img src="https://capsule-render.vercel.app/api?type=waving&color=0:10243f,50:ffb000,100:ff5d73&height=240§ion=header&text=2026%20Wrapped&fontSize=64&fontColor=fff8ec&animation=fadeIn&fontAlignY=35&desc=AI%202027%20Forecast%20%E2%80%A2%20Interactive%20Story%20Deck%20%E2%80%A2%20Wish%20Wall&descAlignY=65&descSize=18" alt="2026 Wrapped Header Banner" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Frontend-HTML5%20%7C%20CSS3%20%7C%20Vanilla%20JS-ffb000?style=for-the-badge" alt="Frontend" />
  <img src="https://img.shields.io/badge/AI-Gemini%202.5%20Flash-4285F4?style=for-the-badge&logo=googlegemini&logoColor=white" alt="Gemini AI" />
  <img src="https://img.shields.io/badge/Backend-Vercel%20Serverless-000000?style=for-the-badge&logo=vercel" alt="Vercel" />
  <img src="https://img.shields.io/badge/Database-Neon%20Postgres-2ee6c5?style=for-the-badge&logo=postgresql&logoColor=14121f" alt="Neon Postgres" />
</p>

## About the Project

**2026 Wrapped + AI 2027 Forecast** is an interactive, full-stack web application that decodes your 2026 vibe through a quick 7-question quiz, generates a personalized **2027 prediction** powered by the Gemini API (with a built-in fallback formula), exports a downloadable **3D glassmorphic 1080×1920 PNG Vision Card**, and hosts a live **2027 Wish Wall** backed by Neon PostgreSQL.

## Features

- **7-Question "Vibe Check" Quiz:** Low-friction personality quiz featuring illustrated gradient **mood cards** (*Mountains, Beach, Neon City, Countryside*) instead of a long literal form.
- **AI-Powered Year Decoder (`/api/analyze`):** Synthesizes indirect user choices into a custom **Archetype**, punchy **2026 Vibe Check**, **2027 Plot Twist**, **3 visual stat scores**, and an **auto-matched color theme** using **Gemini 2.5 Flash**.
- **Graceful Fallback Engine:** Includes a deterministic backend scoring formula so the app works seamlessly even without an API key or if rate limits are hit.
- **Interactive Story Deck & Reveal Orb:** Animated count-up scores, sliding stat bars, and a **tap-to-reveal 2027 Orb** that bursts into fireworks when cracked open.
- **3D Glassmorphic Vision Card (`1080×1920`):** Draws custom vector scenery (mountain peaks, ocean waves, neon skyline, or golden hills), radial glow clouds, stat bars, and mantra directly on HTML5 `<canvas>` with **3D cursor-tilt**, one-click PNG download, and Web Share Sheet support.
- **Interactive Constellation Sky & Fireworks:** Real-time HTML5 `<canvas>` background with glowing pointer-reactive particles and tap-to-burst confetti fireworks.
- **Live 2027 Countdown & World Clock:** Counts down to New Year 2027 with live times for Auckland, Tokyo, Delhi, London, and New York.
- **Web Audio Sound Effects:** Lightweight synthesized sound effects with a mute/unmute toggle (no external MP3 files).
- **2027 Wish Wall & Live Counter:** Serverless API routes connected to Neon Postgres to track total cards created and persist user wishes.

## Project Structure

```text
wrapped-2026/
├── api/
│   ├── analyze.js         # POST AI analysis & 2027 prediction (Gemini API + fallback)
│   ├── stats.js           # GET/POST live card counter
│   ├── wishes.js          # GET/POST wishes
│   └── wishes-delete.js   # Admin delete endpoint (protected by ADMIN_KEY)
├── css/
│   ├── base.css           # Core layout, dark theme, typography & glassmorphic UI
│   └── animation.css      # Mood cards, stat bars, reveal orb & 3D card tilt
├── js/
│   ├── api.js             # Frontend fetch helpers for Vercel API routes
│   ├── app.js             # Main app controller, auto-theme & Wish Wall wiring
│   ├── card.js            # 1080×1920 Canvas Vision Card & vector art generator
│   ├── effects.js         # Sky, glowing cursor, fireworks, audio & countdown
│   ├── quiz.js            # 7-question vibe quiz, mood cards & theme palettes
│   ├── share.js           # Mobile Web Share API & social links
│   └── slides.js          # Animated story deck & interactive reveal orb
├── sql/
│   └── schema.sql         # Neon Postgres table definitions
├── index.html             # Single-page entry point
└── package.json
```

## Setup & Deployment

1. **Database (Neon):**
   - Create a project on [Neon](https://neon.tech/).
   - Open **Postgres database → SQL Editor**, paste the contents of `sql/schema.sql`, and click **Run**.
   - Copy your Postgres connection string (`postgresql://...`).

2. **Environment Variables (Vercel):**
   Add the following in **Settings → Environment Variables**:
   - `DATABASE_URL` — your Neon Postgres connection string.
   - `GEMINI_API_KEY` — your free Gemini API key from [Google AI Studio](https://aistudio.google.com/) *(optional: falls back to the built-in formula if omitted)*.
   - `ADMIN_KEY` — a secret key for admin endpoints.

3. **Run Locally (Optional):**
   ```bash
   npm i -g vercel
   vercel dev
   ```

4. **Deploy:**
   - Import the repository into [Vercel](https://vercel.com/) with Framework Preset set to **Other** and Root Directory `./`.
   - Click **Deploy**. Every push to `main` redeploys automatically.

## Tech Stack

- **UI & Graphics:** HTML5 Canvas (`#sky`, `#fx`, `#cv`), CSS3 (Glassmorphism, CSS Variables), Web Animations API, Web Audio API
- **JavaScript:** ES Modules (`type="module"`) with null-safe DOM guards and `prefers-reduced-motion` support
- **AI:** Google Gemini API (`gemini-2.5-flash`) with deterministic fallback
- **Hosting & API:** Vercel Serverless Functions
- **Database:** Neon (Serverless PostgreSQL)

## Credits

Built by [Kanak0091](https://github.com/Kanak0091) — December 2026.

<!-- Footer Banner -->
<p align="center">
  <img src="https://capsule-render.vercel.app/api?type=waving&color=0:ff5d73,50:ffb000,100:10243f&height=120§ion=footer&text=Made%20by%20Kanak0091%20%E2%80%A2%20December%202026&fontSize=20&fontColor=fff8ec&fontAlignY=60" alt="2026 Wrapped Footer Banner" />
</p>