# Harshvardhan Aman — Portfolio

Interactive, cinema-inspired personal portfolio of **Harshvardhan Aman**, uniting real photography, live CMS-backed projects, travel archives, journal dispatches, and **Harvish** (personal RAG AI representative).

- **AI Representative & Admin CMS (Live):** [https://harvish.onrender.com](https://harvish.onrender.com)
- **Owner Portfolio Studio:** [https://harvish.onrender.com/admin/portfolio](https://harvish.onrender.com/admin/portfolio)
- **Target Hosting:** Vercel (zero-cost personal/job-hunt tier) with custom domain slot ready via `NEXT_PUBLIC_SITE_URL`

## Highlights Built (Phases 1–3)

- **Netflix-Noir Opening Premiere (`CinemaIntro.tsx`):** Pure black opening where `HARSHVARDHAN AMAN` drops cleanly on one line (`Bebas Neue`), reveals the cutout portrait behind the typography, slot-flips in 3D to `PORTFOLIO`, and transitions smoothly onto the compact Hero.
- **Hanging Lamp Pull-Cord & Smokey Atmosphere Switch (`PullCordLamp.tsx` + `SmokeOverlay.tsx`):** Spring-physics cord anchored on the top-right edge sweeping volumetric smoke across three dark themes: **Netflix Noir**, **Wayne Graphite**, and **Gotham Midnight**.
- **Tactile Procedural Audio (`soundEngine.ts`):** Zero-asset Web Audio engine (muted by default) generating crisp clicks, hover ticks, pull-chain audio, scroll ticks, and room tone.
- **Stealth Armor Layout & Site-Wide Transitions (`template.tsx` + `FlipText.tsx`):** Matte carbon-kevlar surfaces, beveled armor plates, custom geometric blade-star crests, native OS cursor preserved, and shutter transitions across `/`, `/projects`, `/campus`, `/travel`, `/journey`, `/blog`, `/blog/[slug]`, and `/upload`.
- **ImageKit Media Pipeline (`src/lib/imagekit.ts` + `/upload`):** No-card direct browser uploads using server-signed HMAC-SHA1 tokens, secret-protected `/api/media/*` routes, pagination, safe two-click delete, and local Sharp WebP optimizer (`scripts/optimize-media.mjs`).
- **Living Botanical Photo Tree (`MediaTreeGallery.tsx`):** Procedural organic green tree with tapered limbs, bark grain, mossy roots, and layered leaf sprays where uploaded photos hang like swaying fruits in their exact natural aspect ratios (`9:16`, `16:9`, `1:1`, or wide), with **Living Tree / Compact** toggle and fullscreen Lightbox (`←` / `→` / `Esc`).
- **Live Harvish CMS Integration (`src/lib/portfolioCms.ts`):** Connects `/`, `/projects`, `/campus`, `/travel`, `/journey`, `/blog`, and `/blog/[slug]` directly to `harvish` + Neon PostgreSQL via same-origin proxy & `<Suspense>` streaming with XSS-safe JSX Markdown (`SafeMarkdown.tsx`) and graceful fallbacks if the backend is asleep.

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Framework** | Next.js 16 (App Router, Cache Components), React, TypeScript, Tailwind CSS v4 |
| **Motion & Audio** | GSAP (`ScrollTrigger`), Lenis smooth scroll, Web Audio API |
| **Media CDN & Optimization** | ImageKit (`Forever Free`), Sharp (local batch WebP tool) |
| **CMS & AI Backend** | Harvish FastAPI + Neon PostgreSQL (`portfolio_*` tables & `pgvector` RAG) |

## Project Structure

```text
harshvardhan-portfolio/
├── public/images/         # Local preview assets (cutout portrait, hero & project fallbacks)
├── scripts/               # Local Sharp WebP optimizer (optimize-media.mjs)
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── media/     # Signed ImageKit upload, list, delete & CMS-merged gallery route
│   │   │   └── portfolio/ # Same-origin proxy route for live CMS projects
│   │   ├── projects/      # Live CMS projects + dynamic build snapshots tree
│   │   ├── campus/        # Live IIT Patna botanical photo tree + motion reels
│   │   ├── travel/        # Live travel archive botanical photo tree
│   │   ├── journey/       # Live CMS timeline milestones (fallback prompts when empty)
│   │   ├── blog/          # Live journal index + /blog/[slug] JSX Markdown reader
│   │   ├── upload/        # Secret-protected ImageKit upload & delete studio
│   │   ├── template.tsx   # Site-wide shutter & scroll choreography
│   │   ├── layout.tsx     # Bebas Neue + Inter fonts, pull-cord, smoke & sound layers
│   │   └── globals.css    # 3 dark themes, armor geometry & botanical sway animations
│   ├── components/        # CinemaIntro, HomeCinema, MediaTreeGallery, MediaUploadStudio, SafeMarkdown, PullCordLamp, SmokeOverlay, FlipText
│   └── lib/               # portfolioCms.ts, imagekit.ts, mediaUrl.ts, moods.ts, siteData.ts, soundEngine.ts
├── .env.example           # Environment variable template (no real secrets)
└── package.json
```

## Local Setup (Windows PowerShell)

```powershell
git clone https://github.com/Harshvardhanaman/harshvardhan-portfolio.git
cd harshvardhan-portfolio
npm install
copy .env.example .env
# Fill in HARVISH_API_URL, NEXT_PUBLIC_MEDIA_BASE_URL, IMAGEKIT_PUBLIC_KEY,
# IMAGEKIT_PRIVATE_KEY, and ADMIN_UPLOAD_SECRET inside .env
npm run dev
```

## Roadmap

- [x] **Phase 1:** Netflix-Noir Opening Premiere, Pull-Cord Smoke Moods, Procedural Sound & Multi-Page Shell
- [x] **Phase 2:** No-Card ImageKit Upload/Delete Studio, Sharp Optimizer & Living Botanical Photo Tree (`v0.2.0`)
- [x] **Phase 3:** Neon PostgreSQL CMS inside Harvish (`/admin/portfolio`, direct PC/mobile file uploads) + Live Frontend Integration (`v0.3.0`)
- [ ] **Phase 4:** Verified Journey Timeline Data Entry & First Live Blog Dispatches
- [ ] **Phase 5:** Embedded `/ask` Harvish Cinema Stage (Text + 3D Voice via IP-safe Next.js proxy)
- [ ] **Phase 6:** DPDP-Ready Cookie Consent (`EN | हिंदी`), Legal Pages, Dynamic `sitemap.ts`, `robots.ts` & JSON-LD SEO
- [ ] **Phase 7:** Production Deployment, Custom Domain Slot & Search Console Indexing
