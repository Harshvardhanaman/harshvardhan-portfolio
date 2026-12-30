"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { BladeStar, StealthCrest } from "@/components/BatEmblems";
import { SoundToggle } from "@/components/SoundToggle";

const NAV_ITEMS = [
  { label: "Projects", href: "/projects", external: false },
  { label: "Campus", href: "/campus", external: false },
  { label: "Travel", href: "/travel", external: false },
  { label: "Journey", href: "/journey", external: false },
  { label: "Journal", href: "/blog", external: false },
  { label: "Harvish", href: "https://harvish.onrender.com", external: true },
] as const;

interface SiteHeaderProps {
  activeRoute?: string;
}

export function SiteHeader({ activeRoute = "/" }: SiteHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-40 border-b border-[var(--line)]/50 bg-[var(--surface-glass)]/85 backdrop-blur-md">
        <div className="header-wrap flex items-center justify-between gap-4 py-4">
          {/* Crest + Initials */}
          <Link
            href="/"
            onClick={() => setMenuOpen(false)}
            className="inline-flex items-center gap-2.5 font-display text-base font-semibold tracking-[0.22em] text-[var(--ink)] transition-colors hover:text-[var(--accent)] sm:text-lg"
          >
            <StealthCrest className="h-4 w-7 text-[var(--accent)]" />
            <span>
              H<span className="text-[var(--accent)]">·</span>A
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-7 lg:flex" aria-label="Primary navigation">
            {NAV_ITEMS.map((item) => {
              const isCurrent = !item.external && activeRoute === item.href;
              if (item.external) {
                return (
                  <a
                    key={item.label}
                    href={item.href}
                    target="_blank"
                    rel="noreferrer"
                    className="nav-link nav-link-accent"
                  >
                    {item.label}
                  </a>
                );
              }
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={`nav-link ${isCurrent ? "text-[var(--accent)] is-active" : ""}`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Utilities: Sound + Mobile Menu Toggle (always clear of pull-cord rope) */}
          <div className="flex items-center gap-2.5">
            <SoundToggle />
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
              className="royal-pill inline-flex h-9 w-9 cursor-pointer items-center justify-center text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] lg:hidden"
            >
              {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Full-Screen Cinematic Mobile Navigation Overlay */}
      {menuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          className="mobile-menu-overlay fixed inset-0 z-[50] flex flex-col justify-center bg-[#030406]/97 px-8 backdrop-blur-lg lg:hidden"
        >
          <button
            type="button"
            onClick={() => setMenuOpen(false)}
            aria-label="Close menu"
            className="royal-pill absolute left-5 top-5 inline-flex h-10 w-10 cursor-pointer items-center justify-center text-[var(--ink)]"
          >
            <X className="h-5 w-5" />
          </button>

          <nav className="flex flex-col gap-6">
            <Link
              href="/"
              onClick={() => setMenuOpen(false)}
              className="mobile-nav-link font-display text-3xl uppercase tracking-[0.12em] text-[var(--ink)] transition-colors hover:text-[var(--accent)]"
              style={{ animationDelay: "0.04s" }}
            >
              Home
            </Link>
            {NAV_ITEMS.map((item, idx) =>
              item.external ? (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => setMenuOpen(false)}
                  className="mobile-nav-link inline-flex items-center gap-3 font-display text-3xl uppercase tracking-[0.12em] text-[var(--accent)]"
                  style={{ animationDelay: `${0.08 + idx * 0.05}s` }}
                >
                  <BladeStar className="h-4 w-4" />
                  <span>{item.label}</span>
                </a>
              ) : (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className={`mobile-nav-link font-display text-3xl uppercase tracking-[0.12em] transition-colors hover:text-[var(--accent)] ${
                    activeRoute === item.href ? "text-[var(--accent)]" : "text-[var(--ink)]"
                  }`}
                  style={{ animationDelay: `${0.08 + idx * 0.05}s` }}
                >
                  {item.label}
                </Link>
              )
            )}
          </nav>
        </div>
      )}
    </>
  );
}
