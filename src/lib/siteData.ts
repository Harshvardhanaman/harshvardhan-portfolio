export interface ProjectItem {
  roman: string;
  slug: string;
  title: string;
  role: string;
  stack: string;
  summary: string;
  image: string;
  href: string;
  external: boolean;
  cta: string;
  status: "Live" | "In Progress" | "Upcoming";
}

export const FLAGSHIP_PROJECTS: readonly ProjectItem[] = [
  {
    roman: "I",
    slug: "digital-student-path",
    title: "Digital Student Path",
    role: "Software Engineer & Co-Founder",
    stack: "Flutter · Firebase · Razorpay",
    summary:
      "Two Play Store apps, a web platform, and an admin panel connecting students with accommodation, mess services, libraries, courses, and peer communities.",
    image: "/images/project-dsp.jpg",
    href: "https://digitalstudentpath.com",
    external: true,
    cta: "Visit Platform",
    status: "Live",
  },
  {
    roman: "II",
    slug: "harvish",
    title: "Harvish",
    role: "Personal RAG AI Representative",
    stack: "FastAPI · Neon pgvector · Gemini",
    summary:
      "Voice-enabled RAG platform with 4-tier SQL privacy, Google Drive sync, 3-day soft-delete Recycle Bin, neural male speech, and fast/deep Gemini routing.",
    image: "/images/project-harvish.jpg",
    href: "https://harvish.onrender.com",
    external: true,
    cta: "Open Harvish",
    status: "Live",
  },
  {
    roman: "III",
    slug: "harshvardhan-portfolio",
    title: "This Portfolio",
    role: "Interactive Archive & CMS Shell",
    stack: "Next.js 16 · GSAP · Lenis · R2",
    summary:
      "Dark-armor editorial site bringing together projects, IIT Patna campus life, travel frames, journal posts, and Harvish with Cloudflare R2 uploads next.",
    image: "/images/project-portfolio.jpg",
    href: "/projects",
    external: false,
    cta: "View Arsenal",
    status: "In Progress",
  },
] as const;

export const EXTRA_PROJECTS: readonly ProjectItem[] = [
  {
    roman: "IV",
    slug: "tech-solution",
    title: "Tech Solution",
    role: "Flutter & Firebase Application",
    stack: "Flutter · Dart · Firebase",
    summary:
      "Customer-facing mobile application built under the TechSolutionSystem workspace. Full case study and screenshots connect through the Phase 3 Admin Center.",
    image: "/images/project-techsolution.jpg",
    href: "/projects",
    external: false,
    cta: "In Development",
    status: "In Progress",
  },
  {
    roman: "V",
    slug: "upcoming-ai-agents",
    title: "Next AI Agents",
    role: "Planned Multi-Agent Systems",
    stack: "Python · FastAPI · Tool Calling",
    summary:
      "Reserved armory slot for upcoming specialized AI agents published directly from the Owner Admin Center as each build ships.",
    image: "/images/project-agents.jpg",
    href: "/projects",
    external: false,
    cta: "Classified",
    status: "Upcoming",
  },
] as const;

export const SITE_CHAPTERS = [
  {
    roman: "I",
    title: "Projects Arsenal",
    href: "/projects",
    detail: "Digital Student Path, Harvish, Tech Solution, and upcoming AI agents.",
    count: "5 Files",
  },
  {
    roman: "II",
    title: "IIT Patna Campus",
    href: "/campus",
    detail: "Dedicated documentary gallery ready for your ~20 college photos and B-roll clips.",
    count: "20+ Shots Planned",
  },
  {
    roman: "III",
    title: "Travel Expeditions",
    href: "/travel",
    detail: "Location-tagged travel frames, short videos, dates, and field stories.",
    count: "20+ Shots Planned",
  },
  {
    roman: "IV",
    title: "Origin Timeline",
    href: "/journey",
    detail: "Chronological chapter view awaiting your exact verified dates and milestones.",
    count: "Timeline Ready",
  },
  {
    roman: "V",
    title: "Field Journal",
    href: "/blog",
    detail: "Engineering notes and essays with direct sync into Harvish RAG.",
    count: "CMS Phase 3",
  },
] as const;

export const CAMPUS_FRAME_SLOTS = [
  { num: "01", label: "Main Gate & Arrival", note: "Wide establishing shot" },
  { num: "02", label: "Academic Block", note: "Architecture & corridors" },
  { num: "03", label: "Library Nights", note: "Study & build sessions" },
  { num: "04", label: "Hostel & Campus Dusk", note: "Evening atmosphere" },
  { num: "05", label: "Friends & Events", note: "College memories" },
  { num: "06", label: "B-Roll Reel Clip", note: "4–8s muted MP4 / WebM" },
] as const;

export const TRAVEL_EXPEDITION_SLOTS = [
  { num: "01", title: "Destination Album I", meta: "Photos + GPS coords + story" },
  { num: "02", title: "Destination Album II", meta: "Photos + GPS coords + story" },
  { num: "03", title: "Destination Album III", meta: "Photos + GPS coords + story" },
  { num: "04", title: "Road & Motion Clips", meta: "Short looping B-roll reels" },
] as const;

export const JOURNEY_CHAPTER_SLOTS = [
  {
    roman: "I",
    phase: "Early Spark",
    prompt: "Share your school / first coding milestone date and short note when we fill this page.",
  },
  {
    roman: "II",
    phase: "IIT Patna Years",
    prompt: "Exact enrollment date, key semesters, BSc 3-year completion, and campus highlights.",
  },
  {
    roman: "III",
    phase: "Suharya Digital Student Path",
    prompt: "Role timeline (started Feb 6, 2026), app launches, and key engineering wins.",
  },
  {
    roman: "IV",
    phase: "Harvish & AI Systems",
    prompt: "Harvish v1.0.0 launch, RAG pipeline build, and next AI agents.",
  },
] as const;
