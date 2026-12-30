# Harshvardhan Aman — Interactive Portfolio

Interactive portfolio of **Harshvardhan Aman** built with **Next.js 16 (App Router)**, **GSAP**, **Lenis**, and **ImageKit**, styled in a dark cinema palette (**Netflix Noir**, **Wayne Graphite**, and **Gotham Midnight**) with a hanging pull-cord atmosphere switch and volumetric smoke transitions.

## Features Implemented (Phases 1–2)

- **Opening Title Premiere:** Pitch-black masked letter cascade (`HARSHVARDHAN AMAN`) synchronized with a transparent cutout portrait reveal, 3D slot-flip into `PORTFOLIO`, and seamless transition into a compact Hero.
- **3 Pull-Cord Dark Moods + Smoke Transition:** Weighted right-edge hanging pull-cord with damped spring physics, procedural Web Audio switch/tap sound effects (muted by default), and a 60 FPS volumetric smoke wave cycling between **Netflix Noir**, **Wayne Graphite**, and **Gotham Midnight**.
- **Site-Wide Route Transitions & Responsive Layout:** Dedicated App Router pages (`/`, `/projects`, `/campus`, `/travel`, `/journey`, `/blog`, `/upload`), carbon shutter route transitions, full-screen mobile navigation drawer, and native OS cursor preservation.
- **No-Card ImageKit Media Pipeline:** Direct signed browser uploads (`/api/media/presign`), paginated library listing (`/api/media/list`), safe two-click deletion (`/api/media/delete`), and a local Sharp batch optimizer (`scripts/optimize-media.mjs`).
- **Living Botanical Photo Tree (`/campus`, `/travel`, `/projects`):** Procedural tapered SVG tree with layered leafy sprays, gently drifting leaves, and swaying photos hanging from exact branch points in their natural aspect ratios (portrait, square, wide, or short MP4/WebM clips). Includes **Living Tree** / **Compact Masonry** toggles and a fullscreen lightbox (`←` / `→` / `Esc`), scaling dynamically with zero blank placeholder boxes.

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Framework** | Next.js 16.5 (App Router, Turbopack), React, TypeScript |
| **Styling & Motion** | Tailwind CSS v4, GSAP (`ScrollTrigger`), Lenis, `Bebas Neue` & `Inter` |
| **Media CDN & Uploads** | ImageKit (signed HMAC-SHA1 direct uploads, width-only `f-auto` transforms), Sharp |
| **Audio** | Procedural Web Audio API engine (zero external audio files) |
| **Backend CMS & AI (Phase 3+)** | [Harvish](https://github.com/Harshvardhanaman/harvish) (FastAPI, Neon PostgreSQL + `pgvector`, Gemini) |

## Project Structure

```text
harshvardhan-portfolio/
├── scripts/
│   └── optimize-media.mjs       # Local Sharp WebP optimizer (keeps portrait alpha)
├── src/
│   ├── app/
│   │   ├── api/media/           # presign, list, delete (protected) + gallery (public)
│   │   ├── blog/                # Journal page (Phase 3–4 dynamic MDX/CMS)
│   │   ├── campus/              # Live IIT Patna botanical photo tree + B-roll clips
│   │   ├── journey/             # Timeline page (populated in Phase 4)
│   │   ├── projects/            # Flagship & active projects + build snapshots tree
│   │   ├── travel/              # Live travel botanical photo tree
│   │   ├── upload/              # Protected ImageKit upload & delete studio
│   │   ├── globals.css          # 3 dark mood themes, armor geometry & tree sway animations
│   │   ├── layout.tsx           # Fonts, mood boot script, SmokeOverlay, PullCordLamp
│   │   └── template.tsx         # Route shutter transitions & scroll-triggered reveals
│   ├── components/              # CinemaIntro, HomeCinema, MediaTreeGallery, MediaUploadStudio, etc.
│   └── lib/                     # moods.ts, imagekit.ts, mediaUrl.ts, siteData.ts, soundEngine.ts
├── .env.example                 # Environment variable template (no real secrets)
└── README.md
```

## Local Setup (Windows PowerShell)

```powershell
git clone [https://github.com/Harshvardhanaman/harshvardhan-portfolio.git](https://github.com/Harshvardhanaman/harshvardhan-portfolio.git)
cd harshvardhan-portfolio
npm install
copy .env.example .env.local
# Fill in NEXT_PUBLIC_MEDIA_BASE_URL, IMAGEKIT_PUBLIC_KEY, IMAGEKIT_PRIVATE_KEY,
# and a 16+ char ADMIN_UPLOAD_SECRET. Never commit .env or .env.local.
npm run dev
```

Open `http://localhost:3000` for the portfolio and `http://localhost:3000/upload` to upload or delete photos.

## Build Roadmap

- [x] **Phase 1:** Design system, 3-mood pull-cord lamp, smoke transition, procedural sound, opening premiere & multi-page shell
- [x] **Phase 2:** No-card ImageKit media pipeline, `/upload` studio with delete, and dynamic **Living Botanical Photo Tree**
- [ ] **Phase 3:** Neon PostgreSQL Portfolio CMS & `/admin/portfolio` control center inside Harvish (with RAG sync)
- [ ] **Phase 4:** Live CMS-backed `/projects/[slug]`, `/blog/[slug]`, photo metadata on trees & `/journey` timeline
- [ ] **Phase 5:** Embedded Harvish AI proxy + `/ask` voice/text stage
- [ ] **Phase 6:** DPDP cookie consent (`EN | हिंदी`), `/privacy`, `/cookies`, dynamic `sitemap.ts`, `robots.ts` & JSON-LD SEO
- [ ] **Phase 7:** Production deployment, analytics & Search Console indexing
