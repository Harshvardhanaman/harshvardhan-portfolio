# Harshvardhan Aman — Portfolio

Interactive, cinema-inspired personal portfolio of **Harshvardhan Aman**, built to connect real photography, engineering projects, travel archives, journal posts, and **Harvish** (personal RAG AI representative) inside one scalable web app.

- **AI Representative (Live):** https://harvish.onrender.com
- **Target Hosting:** Vercel (zero-cost personal/job-hunt tier) with custom domain slot ready via `NEXT_PUBLIC_SITE_URL`

## Highlights Built So Far (Phases 1–2)

- **Netflix-Noir Opening Premiere (`CinemaIntro.tsx`):** Pure black opening where `HARSHVARDHAN AMAN` drops cleanly on one line (`Bebas Neue`), reveals your cutout portrait behind the typography, slot-flips in 3D to `PORTFOLIO`, and transitions smoothly onto the compact Hero.
- **Hanging Lamp Pull-Cord & Smokey Atmosphere Switch (`PullCordLamp.tsx` + `SmokeOverlay.tsx`):** Physical spring-physics cord anchored on the top-right edge that sweeps full-screen volumetric smoke across three dark themes: **Netflix Noir**, **Wayne Graphite**, and **Gotham Midnight**.
- **Tactile Procedural Audio (`soundEngine.ts`):** Zero-asset Web Audio engine (muted by default) generating crisp clicks, hover ticks, pull-chain switch audio, scroll film-gate ticks, and subtle room tone.
- **Stealth Armor Layout & Site-Wide Transitions (`template.tsx` + `FlipText.tsx`):** Matte carbon-kevlar surfaces, beveled 45-degree armor plates, custom geometric blade-star crests, native OS cursor preserved, and shutter transitions across `/`, `/projects`, `/campus`, `/travel`, `/journey`, `/blog`, and `/upload`.
- **ImageKit Media Pipeline (`src/lib/imagekit.ts` + `/upload`):** No-card direct browser uploads using server-signed HMAC-SHA1 tokens, secret-protected `/api/media/*` routes, bucket listing with pagination, safe two-click delete, and local Sharp WebP optimizer (`scripts/optimize-media.mjs`).
- **Living Botanical Photo Tree (`MediaTreeGallery.tsx`):** Procedural organic green tree with tapered limbs, bark grain, mossy roots, and layered leaf sprays where uploaded photos hang like swaying fruits in their **exact natural aspect ratios** (`9:16`, `16:9`, `1:1`, or wide panoramas)—with zero blank placeholder slots, unlimited growth, **Living Tree / Compact** toggle, and fullscreen Lightbox (`←` / `→` / `Esc`).

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Framework** | Next.js 16 (App Router), React, TypeScript, Tailwind CSS v4 |
| **Motion & Audio** | GSAP (`ScrollTrigger`), Lenis smooth scroll, Web Audio API |
| **Media CDN & Optimization** | ImageKit (`Forever Free`), Sharp (local batch WebP tool) |
| **Planned CMS & AI Backend** | Harvish FastAPI + Neon PostgreSQL (`portfolio_*` tables & `pgvector` RAG) |

## Project Structure

```text
harshvardhan-portfolio/
├── public/images/         # Local preview assets (cutout portrait, hero & project fallbacks)
├── scripts/               # Local Sharp WebP optimizer (optimize-media.mjs)
├── src/
│   ├── app/
│   │   ├── api/media/     # Signed ImageKit upload, list, delete & public gallery endpoints
│   │   ├── projects/      # Arsenal showcase + dynamic uploaded build snapshots tree
│   │   ├── campus/        # Live IIT Patna botanical photo tree + motion reels
│   │   ├── travel/        # Live travel archive botanical photo tree
│   │   ├── journey/       # Chronological timeline view (populated via CMS in Phase 3–4)
│   │   ├── blog/          # Journal dispatches view (populated via CMS in Phase 3–4)
│   │   ├── upload/        # Secret-protected ImageKit upload & delete studio
│   │   ├── template.tsx   # Site-wide shutter & scroll choreography
│   │   ├── layout.tsx     # Bebas Neue + Inter fonts, pull-cord, smoke & sound layers
│   │   └── globals.css    # 3 dark themes, armor geometry & botanical sway animations
│   ├── components/        # CinemaIntro, HomeCinema, MediaTreeGallery, MediaUploadStudio, PullCordLamp, SmokeOverlay, FlipText
│   └── lib/               # imagekit.ts, mediaUrl.ts, moods.ts, siteData.ts, soundEngine.ts
├── .env.example           # Environment variable template (no real secrets)
└── package.json
```

## Local Setup (Windows PowerShell)

```powershell
git clone [https://github.com/Harshvardhanaman/harshvardhan-portfolio.git](https://github.com/Harshvardhanaman/harshvardhan-portfolio.git)
cd harshvardhan-portfolio
npm install
copy .env.example .env.local
# Fill in NEXT_PUBLIC_MEDIA_BASE_URL, IMAGEKIT_PUBLIC_KEY, IMAGEKIT_PRIVATE_KEY,
# and a 16+ char random ADMIN_UPLOAD_SECRET inside .env.local
npm run dev
```

## Useful Commands

```powershell
# Start local development server (http://localhost:3000)
npm run dev

# Verify TypeScript and production Next.js build
npm run build

# Compress a local photo folder into optimized WebP files before uploading
node scripts/optimize-media.mjs "<your-real-folder-path>" campus
```

## Roadmap

- [x] **Phase 1:** Netflix-Noir Opening Premiere, Pull-Cord Smoke Moods, Procedural Sound & Multi-Page Shell
- [x] **Phase 2:** No-Card ImageKit Upload/Delete Studio, Sharp Optimizer & Living Botanical Photo Tree (`v0.2.0`)
- [ ] **Phase 3:** Neon PostgreSQL CMS & Code-Free Owner Admin Center inside Harvish (`/admin/portfolio`) + Live Frontend Wiring
- [ ] **Phase 4:** Dynamic Case Studies, Travel Story Details, Blog MDX/Markdown Reader & Exact Journey Timeline
- [ ] **Phase 5:** Embedded `/ask` Harvish Cinema Stage (Text + 3D Voice via IP-safe Next.js proxy)
- [ ] **Phase 6:** DPDP-Ready Cookie Consent (`EN | हिंदी`), Legal Pages, Dynamic `sitemap.ts`, `robots.ts` & JSON-LD SEO
- [ ] **Phase 7:** Production Deployment, Custom Domain Slot & Search Console Indexing
