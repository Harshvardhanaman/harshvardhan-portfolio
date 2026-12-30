import { Mic } from "lucide-react";
import { BladeStar, StealthCrest } from "@/components/BatEmblems";
import { FlipText } from "@/components/FlipText";
import { SiteHeader } from "@/components/SiteHeader";

interface SubPageShellProps {
  activeRoute: string;
  dossierCode: string;
  title: string;
  subtitle: string;
  children: React.ReactNode;
}

export function SubPageShell({
  activeRoute,
  dossierCode,
  title,
  subtitle,
  children,
}: SubPageShellProps) {
  return (
    <div className="kevlar-surface relative z-10 flex min-h-screen flex-col">
      <SiteHeader activeRoute={activeRoute} />

      <main className="subpage-main flex-1 pb-24 pt-28 sm:pt-36">
        <div className="wrap">
          <div className="mb-14 border-b border-[var(--line)] pb-10">
            <div className="mb-4 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.28em] text-[var(--accent)]">
              <BladeStar className="h-3.5 w-3.5" />
              <span>{dossierCode}</span>
            </div>
            <FlipText
              text={title}
              as="h1"
              mode="drop"
              trigger="load"
              delay={0.28}
              stagger={0.036}
              className="font-display text-[clamp(2rem,4.8vw,3.9rem)] font-medium uppercase leading-[1.08] tracking-[0.04em] text-[var(--ink)]"
            />
            <p className="mt-4 max-w-2xl text-[15.5px] leading-relaxed text-[var(--ink-muted)]">
              {subtitle}
            </p>
          </div>

          {children}
        </div>
      </main>

      <a
        href="https://harvish.onrender.com"
        target="_blank"
        rel="noreferrer"
        aria-label="Ask Harvish"
        className="armor-pill fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
      >
        <Mic className="h-3.5 w-3.5 text-[var(--accent)]" />
        <span>Harvish</span>
      </a>

      <footer className="border-t border-[var(--line)] bg-[var(--bg)] py-9">
        <div className="wrap flex flex-col items-start justify-between gap-4 text-[11px] uppercase tracking-[0.2em] text-[var(--ink-faint)] sm:flex-row sm:items-center">
          <span className="inline-flex items-center gap-2.5">
            <StealthCrest className="h-3.5 w-6 text-[var(--accent)]/80" />
            <span>© 2026 Harshvardhan Aman</span>
          </span>
          <span>Phase 2 connects Cloudflare R2 · Phase 3 connects Admin CMS</span>
        </div>
      </footer>
    </div>
  );
}
