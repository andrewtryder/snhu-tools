"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ChevronDownIcon, ChevronRightIcon } from "lucide-react";
import type { CourseSummary } from "@/features/courses/lib/courses";

export type CourseCatalogGroup = {
  subject: string;
  courses: CourseSummary[];
};

export function CourseCatalogDirectory({ groups }: { groups: CourseCatalogGroup[] }) {
  const [subjectFilter, setSubjectFilter] = useState<string>("all");
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  const letters = useMemo(() => {
    const set = new Set<string>();
    for (const { subject } of groups) {
      const letter = subject.charAt(0).toUpperCase();
      if (letter) set.add(letter);
    }
    return [...set].sort();
  }, [groups]);

  const filteredGroups = useMemo(() => {
    if (subjectFilter === "all") return groups;
    return groups.filter((g) => g.subject === subjectFilter);
  }, [groups, subjectFilter]);

  const scrollToLetter = (letter: string) => {
    const target = filteredGroups.find((g) => g.subject.startsWith(letter));
    if (!target) return;
    const el = document.getElementById(`catalog-subject-${target.subject}`);
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
    setExpanded((prev) => ({ ...prev, [target.subject]: true }));
  };

  if (groups.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-outline-variant bg-surface-container-low p-8 text-center">
        <p className="text-sm text-on-surface-variant">
          Course listings are temporarily unavailable. Please try again later.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="sticky top-16 z-30 -mx-1 flex flex-wrap items-center gap-2 rounded-lg border border-surface-variant bg-background/95 px-3 py-2 backdrop-blur-sm">
        <span className="text-xs font-semibold text-on-surface-variant sr-only sm:not-sr-only">Jump:</span>
        <nav aria-label="Jump to subject by letter" className="flex flex-wrap gap-1">
          {letters.map((letter) => (
            <button
              key={letter}
              type="button"
              onClick={() => scrollToLetter(letter)}
              className="min-h-[36px] min-w-[36px] rounded-md px-2 text-xs font-bold text-primary hover:bg-surface-container-high focus-visible:outline-2 focus-visible:outline-primary"
            >
              {letter}
            </button>
          ))}
        </nav>
        <label className="ml-auto flex items-center gap-2 text-xs text-on-surface-variant">
          <span className="font-semibold">Subject</span>
          <select
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            className="rounded-md border border-surface-variant bg-surface-container-lowest px-2 py-1.5 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            aria-label="Filter courses by subject"
          >
            <option value="all">All subjects</option>
            {groups.map((g) => (
              <option key={g.subject} value={g.subject}>
                {g.subject} ({g.courses.length})
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="space-y-3">
        {filteredGroups.map(({ subject, courses }) => {
          const isOpen = expanded[subject] ?? false;
          return (
            <section
              key={subject}
              id={`catalog-subject-${subject}`}
              className="scroll-mt-36 rounded-xl border border-surface-variant/80 bg-surface-container-low shadow-2xs"
            >
              <button
                type="button"
                className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                aria-expanded={isOpen}
                onClick={() => setExpanded((prev) => ({ ...prev, [subject]: !isOpen }))}
              >
                <span className="flex items-center gap-2 font-heading text-lg font-bold text-on-surface">
                  {isOpen ? (
                    <ChevronDownIcon className="h-4 w-4 text-outline" aria-hidden="true" />
                  ) : (
                    <ChevronRightIcon className="h-4 w-4 text-outline" aria-hidden="true" />
                  )}
                  {subject}
                </span>
                <span className="rounded-full bg-surface-container px-2.5 py-0.5 text-xs font-medium text-on-surface-variant">
                  {courses.length} {courses.length === 1 ? "course" : "courses"}
                </span>
              </button>
              {isOpen && (
                <div className="border-t border-surface-variant px-5 pb-5 pt-3">
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {courses.map((course) => (
                      <Link
                        key={course.catalog_course_id}
                        href={`/courses/${course.catalog_course_id}`}
                        prefetch={false}
                        className="min-h-[44px] rounded-md border border-surface-variant/40 bg-surface-container-lowest p-2.5 text-xs font-medium text-primary transition-all hover:border-primary/50 hover:bg-surface-container-high hover:shadow-2xs focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary"
                      >
                        <span className="font-bold text-primary">{course.catalog_course_id}</span>
                        {course.title && (
                          <span className="mt-0.5 block truncate font-normal text-on-surface-variant">
                            {course.title}
                          </span>
                        )}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}