"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { ProgramBrowserDialog } from "./ProgramBrowserDialog";
import { BrandBadge } from "./BrandBadge";
import { GlobalSearch } from "./GlobalSearch";

export interface AppHeaderProps {
  currentPage?: "home" | "programs" | "program-detail" | "courses" | "transfers" | "about";
  initialPrograms?: Array<{ slug: string; title: string; credential: string; degreeLevel: string; catalogYear: string }>;
}

type NavSection = "programs" | "courses" | "transfers" | "about" | "home";

function resolveActiveSection(
  pathname: string | null,
  currentPage?: AppHeaderProps["currentPage"]
): NavSection | "home" {
  if (currentPage && currentPage !== "home") {
    if (currentPage === "programs" || currentPage === "program-detail") return "programs";
    if (currentPage === "courses") return "courses";
    if (currentPage === "transfers") return "transfers";
    if (currentPage === "about") return "about";
  }

  if (pathname) {
    if (pathname === "/") return "home";
    if (pathname.startsWith("/courses")) return "courses";
    if (pathname.startsWith("/transfers")) return "transfers";
    if (
      pathname.startsWith("/about") ||
      pathname.startsWith("/methodology") ||
      pathname.startsWith("/data-status")
    ) {
      return "about";
    }
    if (pathname.startsWith("/programs")) return "programs";
  }

  return "home";
}

const NAV_ITEMS: Array<{ id: Exclude<NavSection, "home">; label: string; href: string }> = [
  { id: "programs", label: "Programs", href: "/programs" },
  { id: "courses", label: "Courses", href: "/courses" },
  { id: "transfers", label: "Transfers", href: "/transfers" },
  { id: "about", label: "About", href: "/about" },
];

export function AppHeader({ currentPage = "home", initialPrograms = [] }: AppHeaderProps) {
  const pathname = usePathname();
  const [isBrowserOpen, setIsBrowserOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [focusMobileSearchOnOpen, setFocusMobileSearchOnOpen] = useState(false);
  const mobileDrawerRef = useRef<HTMLDivElement>(null);

  const activeSection = resolveActiveSection(pathname, currentPage);

  const openMobileSearchFromShortcut = useCallback(() => {
    setFocusMobileSearchOnOpen(true);
    setIsMobileMenuOpen(true);
  }, []);

  useEffect(() => {
    if (!isMobileMenuOpen || !focusMobileSearchOnOpen) return;
    const frame = requestAnimationFrame(() => {
      const input = mobileDrawerRef.current?.querySelector<HTMLInputElement>(
        'input[type="search"]',
      );
      input?.focus();
      setFocusMobileSearchOnOpen(false);
    });
    return () => cancelAnimationFrame(frame);
  }, [focusMobileSearchOnOpen, isMobileMenuOpen]);

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-surface-variant bg-surface">
        <div className="mx-auto w-full max-w-[var(--spacing-container-max)] px-4 py-2 md:px-8">
          <div className="flex items-center justify-between gap-3">
            <BrandBadge productName="Tools" ariaLabel="SNHU Tools home" />

            <div className="hidden lg:block lg:max-w-md lg:flex-1 lg:mx-4">
              <GlobalSearch onShortcutUnavailable={openMobileSearchFromShortcut} />
            </div>

            <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
              {NAV_ITEMS.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    aria-current={isActive ? "page" : undefined}
                    className={`rounded-md px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface min-h-[44px] flex items-center ${
                      isActive
                        ? "bg-surface-container-lowest font-semibold text-primary shadow-xs"
                        : "text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <div className="flex items-center gap-1 lg:hidden">
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(true)}
                aria-expanded={isMobileMenuOpen}
                aria-controls="mobile-nav-drawer"
                aria-label="Open menu and search"
                className="p-2 rounded-md text-on-surface-variant hover:bg-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface min-h-[44px] min-w-[44px] flex items-center justify-center"
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {isMobileMenuOpen && (
          <div
            id="mobile-nav-drawer"
            className="fixed inset-0 z-40 bg-black/50"
            onClick={() => setIsMobileMenuOpen(false)}
          >
            <div
              ref={mobileDrawerRef}
              className="fixed top-0 right-0 h-full w-full max-w-sm bg-surface shadow-xl border-l border-surface-variant flex flex-col"
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label="Mobile navigation"
            >
              <div className="flex items-center justify-between border-b border-surface-variant p-4">
                <span className="text-sm font-semibold text-on-surface">Menu</span>
                <button
                  type="button"
                  onClick={() => setIsMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="p-2 rounded-md text-on-surface-variant hover:bg-surface-container-low min-h-[44px] min-w-[44px] flex items-center justify-center"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
              <div className="p-4 border-b border-surface-variant">
                <GlobalSearch
                  placeholder="Search programs, courses, transfers..."
                  registerKeyboardShortcuts={false}
                />
              </div>
              <nav className="flex flex-col p-4 space-y-2 flex-1" aria-label="Mobile navigation">
                {NAV_ITEMS.map((item) => {
                  const isActive = activeSection === item.id;
                  return (
                    <Link
                      key={item.id}
                      href={item.href}
                      aria-current={isActive ? "page" : undefined}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={`rounded-md px-4 py-3 text-base font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface min-h-[44px] flex items-center ${
                        isActive
                          ? "bg-surface-container-lowest font-semibold text-primary shadow-xs"
                          : "text-on-surface hover:bg-surface-container-low"
                      }`}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
            </div>
          </div>
        )}
      </header>

      <ProgramBrowserDialog
        isOpen={isBrowserOpen}
        onClose={() => setIsBrowserOpen(false)}
        initialPrograms={initialPrograms}
      />
    </>
  );
}