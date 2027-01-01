"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { SoundToggle } from "@/components/SoundToggle";

const NAV_ITEMS = [
  { label: "Work", href: "/projects", external: false },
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
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  return (
    <>
      <header className="site-header-bar fixed inset-x-0 top-0 z-40 py-4">
        <div className="header-wrap flex items-center justify-between gap-4">
          <Link
            href="/"
            onClick={() => setMenuOpen(false)}
            className="t-label text-(--ink) transition-colors hover:text-(--accent)"
          >
            Harshvardhan
          </Link>

          <nav aria-label="Primary navigation" className="hidden items-center gap-8 lg:flex">
            {NAV_ITEMS.map((item) => {
              const isCurrent = !item.external && activeRoute === item.href;
              if (item.external) {
                return (
                  <a
                    key={item.label}
                    href={item.href}
                    target="_blank"
                    rel="noreferrer"
                    className="t-label nav-link nav-link-accent"
                  >
                    {item.label}
                  </a>
                );
              }
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={`t-label nav-link ${isCurrent ? "is-active" : ""}`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <SoundToggle />
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              className="btn-outline inline-flex h-10 w-10 cursor-pointer items-center justify-center p-0 lg:hidden"
            >
              {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      {menuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          className="mobile-menu-overlay fixed inset-0 z-50 flex flex-col justify-center bg-(--bg) px-8 lg:hidden"
        >
          <button
            type="button"
            onClick={() => setMenuOpen(false)}
            aria-label="Close menu"
            className="btn-outline absolute left-4 top-4 inline-flex h-12 w-12 cursor-pointer items-center justify-center p-0"
          >
            <X className="h-5 w-5" />
          </button>

          <nav className="flex flex-col gap-6">
            <Link
              href="/"
              onClick={() => setMenuOpen(false)}
              className="mobile-nav-link t-heading text-(--ink) transition-colors hover:text-(--accent)"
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
                  className="mobile-nav-link t-heading text-(--accent)"
                  style={{ animationDelay: `${0.08 + idx * 0.05}s` }}
                >
                  {item.label}
                </a>
              ) : (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className={`mobile-nav-link t-heading transition-colors hover:text-(--accent) ${
                    activeRoute === item.href ? "text-(--accent)" : "text-(--ink)"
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
