export interface ProjectLayer {
  stage: string;
  title: string;
  detail: string;
}

export interface ProjectLink {
  label: string;
  href: string;
  external: boolean;
}

export interface ProjectItem {
  numeral: string;
  slug: string;
  title: string;
  role: string;
  focus: string;
  summary: string;
  image: string;
  status: "Live" | "In Progress" | "Upcoming";
  layers: readonly ProjectLayer[];
  links: readonly ProjectLink[];
}

export const FLAGSHIP_PROJECTS: readonly ProjectItem[] = [
  {
    numeral: "I",
    slug: "digital-student-path",
    title: "Digital Student Path",
    role: "Software Engineer & Co-Founder",
    focus: "Mobile, Web & Payments",
    summary:
      "A student living platform bringing verified stays, daily dining, study libraries, courses, and local services together across two mobile apps, a website, and a partner dashboard.",
    image: "/images/project-dsp.jpg",
    status: "Live",
    layers: [
      {
        stage: "Foundation",
        title: "Accounts, Maps & Live Listings",
        detail: "Verified partner onboarding, location discovery, and cloud-synced student profiles.",
      },
      {
        stage: "Core Experience",
        title: "Bookings & Instant Payments",
        detail: "Integrated checkout flows powering accommodation discovery and service requests.",
      },
    ],
    links: [
      {
        label: "Visit Platform",
        href: "https://digitalstudentpath.com",
        external: true,
      },
    ],
  },
  {
    numeral: "II",
    slug: "harvish",
    title: "Harvish",
    role: "Creator & Systems Engineer",
    focus: "Conversational Voice & Private Knowledge",
    summary:
      "A personal voice assistant that represents my work naturally, remembers curated updates from my private library, keeps personal notes separated by trust level, and replies aloud.",
    image: "/images/project-harvish.jpg",
    status: "Live",
    layers: [
      {
        stage: "Foundation",
        title: "Separated Trust Tiers",
        detail: "Every note and document is gated at the database boundary before any answer is written.",
      },
      {
        stage: "Core Experience",
        title: "Grounded Speech & Speed Modes",
        detail: "Instant voice listening, natural spoken replies, and selectable quick or deep thinking.",
      },
    ],
    links: [
      {
        label: "Meet Harvish",
        href: "https://harvish.onrender.com",
        external: true,
      },
    ],
  },
  {
    numeral: "III",
    slug: "harshvardhan-portfolio",
    title: "This Showcase",
    role: "Design & Engineering",
    focus: "Editorial Motion & Living Archives",
    summary:
      "A low-key photographic portfolio combining a hanging mood cord, scroll-driven camera depth, adaptive natural-ratio galleries, and live updates managed privately.",
    image: "/images/project-portfolio.jpg",
    status: "In Progress",
    layers: [
      {
        stage: "Foundation",
        title: "Adaptive Photo Archive",
        detail: "Photographs render in their exact natural proportions with no cropping or empty slots.",
      },
      {
        stage: "Core Experience",
        title: "Camera Depth & Atmosphere",
        detail: "Directional lighting, royal matte palettes, and smooth scroll-linked camera motion.",
      },
    ],
    links: [
      {
        label: "View Selected Work",
        href: "/projects",
        external: false,
      },
    ],
  },
] as const;

export const EXTRA_PROJECTS: readonly ProjectItem[] = [
  {
    numeral: "IV",
    slug: "tech-solution",
    title: "Tech Solution",
    role: "Application Engineer",
    focus: "Service Experience",
    summary:
      "A dedicated mobile product designed to streamline customer service requests and day-to-day operational updates.",
    image: "/images/project-techsolution.jpg",
    status: "In Progress",
    layers: [],
    links: [],
  },
  {
    numeral: "V",
    slug: "upcoming-agents",
    title: "Upcoming Assistants",
    role: "Research & Prototyping",
    focus: "Applied Automation",
    summary:
      "A space reserved for focused assistants currently being prototyped to handle practical everyday workflows.",
    image: "/images/project-agents.jpg",
    status: "Upcoming",
    layers: [],
    links: [],
  },
] as const;

export const SITE_CHAPTERS = [
  {
    numeral: "I",
    title: "Selected Work",
    href: "/projects",
    detail: "Explore flagship builds, layered overviews, and published write-ups.",
  },
  {
    numeral: "II",
    title: "Campus Life",
    href: "/campus",
    detail: "Moments from IIT Patna presented in their original proportions.",
  },
  {
    numeral: "III",
    title: "Travel",
    href: "/travel",
    detail: "Photographs and short motion clips from places along the way.",
  },
  {
    numeral: "IV",
    title: "Journey",
    href: "/journey",
    detail: "Education, engineering chapters, and turning points over time.",
  },
  {
    numeral: "V",
    title: "Journal",
    href: "/blog",
    detail: "Essays and reflections on building products and learning deeply.",
  },
] as const;

export const JOURNEY_PREVIEW_CHAPTERS = [
  {
    numeral: "I",
    phase: "IIT Patna",
    description: "Undergraduate studies in Computer Science with Data Analytics.",
  },
  {
    numeral: "II",
    phase: "Digital Student Path",
    description: "Engineering mobile apps, web experience, and partner tools from concept to launch.",
  },
  {
    numeral: "III",
    phase: "Harvish",
    description: "Designing a private, voice-enabled representative grounded in real experience.",
  },
] as const;
