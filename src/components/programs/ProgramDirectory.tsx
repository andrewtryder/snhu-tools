"use client";

import React, { useState, useMemo, useCallback } from "react";
import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import {
  getProgramLevelHref,
  getRelatedCategoryPaths,
  PROGRAM_LEVEL_FILTERS,
  PROGRAM_LEVEL_PATHS,
  ProgramLevelCategory,
  ProgramLevelPath,
  getProgramLevelCategory,
} from "@/lib/programLevelCategories";
import { DegreeProgram } from "@/types/program";
import { GraduationCapIcon, ArrowRightIcon, SearchIcon, XIcon, FilterIcon } from "lucide-react";

export function ProgramLevelFilterPills({ level }: { level: ProgramLevelCategory | "all" }) {
  return (
    <nav aria-label="Filter programs by credential level" className="flex flex-wrap gap-2">
      {([{ value: "all" as const, label: "All" }, ...PROGRAM_LEVEL_FILTERS] as const).map((filter) => {
        const active = level === filter.value;
        return (
          <Link
            key={filter.value}
            href={getProgramLevelHref(filter.value)}
            aria-current={active ? "page" : undefined}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
              active
                ? "bg-primary text-on-primary"
                : "bg-surface-container text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface"
            }`}
          >
            {filter.label}
          </Link>
        );
      })}
    </nav>
  );
}

function ProgramCardGrid({ programs }: { programs: DegreeProgram[] }) {
  if (programs.length === 0) {
    return (
      <div role="status" className="rounded-xl border border-surface-variant bg-surface-container-low p-6 text-sm text-on-surface-variant">
        No programs were found in this category.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
      {programs.map((program) => (
        <Card key={program.slug} hoverable className="flex flex-col justify-between space-y-4 relative group">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Badge variant="outline">{getCredentialBadge(program.credential, program.degreeLevel)}</Badge>
            </div>

            <div className="flex items-start gap-2.5">
              <div className="mt-0.5 shrink-0 rounded-md bg-primary-fixed/30 p-2 text-primary">
                <GraduationCapIcon className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-on-surface transition-colors hover:text-primary">
                  <Link href={`/programs/${program.slug}`} prefetch={false}>{program.title}</Link>
                </h2>
                <p className="mt-0.5 text-xs text-on-surface-variant">{program.credential}</p>
              </div>
            </div>

            <p className="line-clamp-3 text-xs text-on-surface-variant">{program.description}</p>
          </div>

          <div className="flex items-center justify-between border-t border-surface-variant pt-3 text-xs text-on-surface-variant">
            <span>
              {program.totalCredits == null ? "N/A Credits" : `${program.totalCredits} Credits`} •{" "}
              {program.requiredCourseCount === 0
                ? "Catalog summary only"
                : `${program.requiredCourseCount} mapped core courses`}
            </span>
            <Link
              href={`/programs/${program.slug}`}
              prefetch={false}
              className="flex items-center gap-1 font-semibold text-primary hover:underline"
            >
              Explore Map <ArrowRightIcon className="h-3.5 w-3.5" />
            </Link>
          </div>
          
          {/* Stretched link for full card clickability */}
          <Link
            href={`/programs/${program.slug}`}
            prefetch={false}
            className="absolute inset-0 z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            aria-label={`View ${program.title} degree map`}
          />
        </Card>
      ))}
    </div>
  );
}

// Helper function to get specific credential badge
function getCredentialBadge(credential: string, degreeLevel: string): string {
  const normalizedCredential = credential.toLowerCase();
  const normalizedLevel = degreeLevel.toLowerCase();

  // Minor
  if (normalizedCredential.includes("minor")) {
    return "Minor";
  }

  // Non Degree
  if (normalizedCredential.includes("non degree")) {
    return "Non-Degree";
  }

  // Doctoral degrees
  if (normalizedCredential.includes("doctoral") || normalizedCredential.includes("doctor of") || /\bphd\b/.test(normalizedCredential)) {
    return "PhD";
  }
  if (normalizedCredential.includes("edd") || normalizedCredential.includes("ed.d")) {
    return "EdD";
  }

  // Master's specific (word-boundary checks avoid false positives like "marketing")
  if (normalizedCredential.includes("master of fine arts") || /\bmfa\b/.test(normalizedCredential)) {
    return "MFA";
  }
  if (
    normalizedCredential.includes("master of education") ||
    normalizedCredential.includes("m.ed") ||
    /\bmed\b/.test(normalizedCredential)
  ) {
    return "MEd";
  }
  if (normalizedCredential.includes("master of business") || /\bmba\b/.test(normalizedCredential)) {
    return "MBA";
  }
  if (normalizedCredential.includes("master of science") || /\bms\b/.test(normalizedCredential)) {
    return "MS";
  }
  if (normalizedCredential.includes("master of arts") || /\bma\b/.test(normalizedCredential)) {
    return "MA";
  }

  // Graduate certificates
  if (normalizedCredential.includes("graduate certificate") || normalizedLevel === "graduate certificate") {
    return "Grad Cert";
  }

  // Undergraduate certificates
  if (normalizedCredential.includes("undergraduate certificate") || normalizedLevel === "undergraduate certificate") {
    return "Cert";
  }

  // Bachelor's
  if (normalizedCredential.includes("bachelor of science") || normalizedLevel === "bs") {
    return "BS";
  }
  if (normalizedCredential.includes("bachelor of arts") || normalizedLevel === "ba") {
    return "BA";
  }
  if (normalizedCredential.includes("rn to bsn")) {
    return "RN to BSN";
  }

  // Associate
  if (normalizedCredential.includes("associate of science") || normalizedLevel === "as") {
    return "AS";
  }
  if (normalizedCredential.includes("associate of arts") || normalizedLevel === "aa") {
    return "AA";
  }

  // Certificate (generic)
  if (normalizedCredential.includes("certificate")) {
    return "Cert";
  }

  return "Other";
}

type ProgramDirectoryProps = {
  title: string;
  description: React.ReactNode;
  level: ProgramLevelCategory | "all";
  programs: DegreeProgram[];
  relatedFromPath?: ProgramLevelPath;
};

export function ProgramDirectory({
  title,
  description,
  level,
  programs,
  relatedFromPath,
}: ProgramDirectoryProps) {
  const relatedCategories = relatedFromPath ? getRelatedCategoryPaths(relatedFromPath) : [];

  // Search state
  const [searchQuery, setSearchQuery] = useState("");
  const [activeLevel, setActiveLevel] = useState<ProgramLevelCategory | "all">(level);

  // Filter programs based on search query and active level
  const filteredPrograms = useMemo(() => {
    let result = programs;

    // Filter by level
    if (activeLevel !== "all") {
      result = result.filter((program) => getProgramLevelCategory(program) === activeLevel);
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.trim().toLowerCase();
      result = result.filter((program) =>
        program.title.toLowerCase().includes(query) ||
        program.credential.toLowerCase().includes(query) ||
        program.slug.toLowerCase().includes(query) ||
        program.description.toLowerCase().includes(query)
      );
    }

    return result;
  }, [programs, activeLevel, searchQuery]);

  // Clear search handler
  const handleClearSearch = useCallback(() => {
    setSearchQuery("");
  }, []);

  // Clear all filters handler
  const handleClearFilters = useCallback(() => {
    setSearchQuery("");
    setActiveLevel("all");
  }, []);

  const hasActiveFilters = searchQuery.trim() !== "" || activeLevel !== "all";

  return (
    <div className="mx-auto w-full max-w-[var(--spacing-container-max)] space-y-6 px-4 py-8 md:px-8">
      <div>
        <h1 className="font-[family-name:var(--font-headline)] text-2xl font-extrabold text-primary sm:text-3xl">
          {title}
        </h1>
        <div className="mt-1 max-w-2xl space-y-2 text-sm text-on-surface-variant">{description}</div>
      </div>

      {/* Sticky Search & Filter Bar */}
      <div className="sticky top-16 z-40 bg-background/80 backdrop-blur-sm border-b border-surface-variant px-4 py-4 md:px-0">
        <div className="space-y-4">
          {/* Search Input with Clear Button */}
          <div className="relative">
            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-on-surface-variant" aria-hidden="true" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search programs by title, credential, or description…"
              className="w-full pl-10 pr-10 py-2.5 text-base rounded-lg border border-surface-variant bg-surface-container focus:outline-2 focus:outline-primary focus:outline-offset-0 transition-colors"
              aria-label="Search degree programs"
              aria-describedby="search-hint"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={handleClearSearch}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-surface-container-high focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2 transition-colors"
                aria-label="Clear search"
              >
                <XIcon className="h-4 w-4 text-on-surface-variant" aria-hidden="true" />
              </button>
            )}
            <span id="search-hint" className="sr-only">Type to filter programs instantly. Press Escape to clear.</span>
          </div>

          {/* Filter Bar - Degree Level Tabs + Active Filter Chips */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            {/* Degree Level Tabs */}
            <nav aria-label="Filter programs by credential level" className="flex flex-wrap gap-2">
              {([{ value: "all" as const, label: "All" }, ...PROGRAM_LEVEL_FILTERS] as const).map((filter) => {
                const isActive = activeLevel === filter.value;
                return (
                  <button
                    key={filter.value}
                    type="button"
                    onClick={() => setActiveLevel(filter.value)}
                    aria-pressed={isActive}
                    aria-current={isActive ? "page" : undefined}
                    className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                      isActive
                        ? "bg-primary text-on-primary shadow-sm"
                        : "bg-surface-container text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface"
                    }`}
                  >
                    {filter.label}
                  </button>
                );
              })}
            </nav>

            {/* Active Filter Chips */}
            {hasActiveFilters && (
              <div className="flex items-center gap-2 flex-wrap">
                {searchQuery && (
                  <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium bg-primary-fixed/30 text-primary">
                    <FilterIcon className="h-3 w-3" aria-hidden="true" />
                    Search: &ldquo;{searchQuery}&rdquo;
                    <button
                      type="button"
                      onClick={handleClearSearch}
                      className="p-0.5 rounded-full hover:bg-primary-fixed/50 focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
                      aria-label="Remove search filter"
                    >
                      <XIcon className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </span>
                )}
                {activeLevel !== "all" && (
                  <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium bg-primary-fixed/30 text-primary">
                    <FilterIcon className="h-3 w-3" aria-hidden="true" />
                    Level: {PROGRAM_LEVEL_FILTERS.find(f => f.value === activeLevel)?.label ?? activeLevel}
                    <button
                      type="button"
                      onClick={() => setActiveLevel("all")}
                      className="p-0.5 rounded-full hover:bg-primary-fixed/50 focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
                      aria-label="Remove level filter"
                    >
                      <XIcon className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </span>
                )}
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="text-xs font-semibold text-primary hover:underline focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2 rounded"
                >
                  Clear all
                </button>
              </div>
            )}
          </div>

          {/* Result Count */}
          <div className="text-sm text-on-surface-variant" aria-live="polite" aria-atomic="true">
            Showing <strong>{filteredPrograms.length}</strong> of <strong>{programs.length}</strong> programs
          </div>
        </div>
      </div>

      <ProgramLevelFilterPills level={level} />

      <ProgramCardGrid programs={filteredPrograms} />

      {relatedFromPath ? (
        <nav aria-label="Related program categories" className="border-t border-surface-variant pt-6">
          <h2 className="text-sm font-bold text-on-surface">Related categories</h2>
          <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm">
            <li>
              <Link href="/programs" className="font-semibold text-primary hover:underline">
                All programs
              </Link>
            </li>
            {relatedCategories.map((entry) => (
              <li key={entry.path}>
                <Link href={`/programs/${entry.path}`} className="font-semibold text-primary hover:underline">
                  {entry.h1}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
    </div>
  );
}

export function getCategoryMeta(path: ProgramLevelPath) {
  const entry = PROGRAM_LEVEL_PATHS.find((item) => item.path === path);
  if (!entry) {
    throw new Error(`Unknown program category path: ${path}`);
  }
  return entry;
}
