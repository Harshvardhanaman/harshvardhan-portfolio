import { SiteHeader } from "@/components/SiteHeader";

interface SubPageShellProps {
  activeRoute: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  children: React.ReactNode;
}

export function SubPageShell({
  activeRoute,
  eyebrow,
  title,
  subtitle,
  children,
}: SubPageShellProps) {
  return (
    <div className="relative z-10 flex min-h-screen flex-col overflow-x-clip">
      <SiteHeader activeRoute={activeRoute} />

      <main className="subpage-main relative z-10 flex-1 pb-24 pt-32">
        <div className="wrap">
          <div className="mb-16 border-b border-(--line) pb-12">
            <p className="t-label text-(--accent)">{eyebrow}</p>
            <h1 className="t-display mt-4 text-(--ink)">{title}</h1>
            <p className="t-body mt-6 max-w-2xl text-(--ink-muted)">{subtitle}</p>
          </div>

          {children}
        </div>
      </main>

      <footer className="relative z-10 border-t border-(--line) bg-(--bg) py-12">
        <div className="wrap flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <span className="t-label text-(--ink-muted)">Harshvardhan Aman · 2027</span>
          <a
            href="https://harvish.onrender.com"
            target="_blank"
            rel="noreferrer"
            className="t-label editorial-cta"
          >
            Speak with Harvish
          </a>
        </div>
      </footer>
    </div>
  );
}
