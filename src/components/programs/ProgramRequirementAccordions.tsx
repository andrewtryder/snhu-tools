"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ChevronDownIcon, ChevronRightIcon } from "lucide-react";
import type { DegreeProgram } from "@/types/program";
import { coursePath, isValidCourseId, normalizeCourseId } from "@/lib/courseCode";

function nodeBelongsToGroup(node: DegreeProgram["nodes"][number], groupId: string) {
  if (node.isPlaceholder || node.isExternal || node.groupCode === "external") {
    return false;
  }
  return node.groupCode === groupId || node.groupCode.startsWith(groupId);
}

function coursesInGroup(program: DegreeProgram, groupId: string) {
  return program.nodes.filter((node) => nodeBelongsToGroup(node, groupId));
}

export function ProgramRequirementAccordions({ program }: { program: DegreeProgram }) {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  const totalProgramCredits = program.totalCredits;

  return (
    <div className="space-y-3">
      {program.groups.map((group) => {
        const courses = coursesInGroup(program, group.id);
        const isOpen = expanded[group.id] ?? false;
        return (
          <div
            key={group.id}
            className="rounded-xl border border-surface-variant bg-surface-container-lowest shadow-xs border-l-4"
            style={{ borderLeftColor: group.colorTheme.border }}
          >
            <button
              type="button"
              className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              aria-expanded={isOpen}
              onClick={() => setExpanded((prev) => ({ ...prev, [group.id]: !isOpen }))}
            >
              <span className="flex items-center gap-2">
                {isOpen ? (
                  <ChevronDownIcon className="h-4 w-4 text-outline" aria-hidden="true" />
                ) : (
                  <ChevronRightIcon className="h-4 w-4 text-outline" aria-hidden="true" />
                )}
                <span className="text-sm font-bold text-on-surface">{group.title}</span>
              </span>
              <span className="text-xs font-semibold text-on-surface-variant shrink-0">
                {group.totalCredits == null ? "Credits not specified" : `${group.totalCredits} credits`}
                {courses.length > 0 ? ` · ${courses.length} mapped` : ""}
              </span>
            </button>
            {isOpen && (
              <div className="border-t border-surface-variant px-4 py-3">
                {courses.length === 0 ? (
                  <p className="text-xs text-on-surface-variant">No mapped courses in this group.</p>
                ) : (
                  <ul className="flex flex-wrap gap-2">
                    {courses.map((course) => {
                      const href = isValidCourseId(normalizeCourseId(course.code))
                        ? coursePath(course.code)
                        : null;
                      return (
                        <li key={course.id}>
                          {href ? (
                            <Link
                              href={href}
                              className="inline-flex rounded-md border border-surface-variant bg-surface-container-low px-2 py-1 text-xs font-semibold text-primary hover:bg-surface-container-high focus-visible:outline-2 focus-visible:outline-primary"
                            >
                              {course.code}
                            </Link>
                          ) : (
                            <span className="inline-flex rounded-md border border-dashed border-outline-variant px-2 py-1 text-xs text-on-surface-variant">
                              {course.code}
                            </span>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            )}
          </div>
        );
      })}

      <div className="rounded-lg border border-primary/30 bg-primary-fixed/20 px-4 py-3 text-sm font-bold text-on-surface">
        Total Program Credits:{" "}
        {totalProgramCredits == null ? "Not specified in catalog snapshot" : totalProgramCredits}
      </div>
    </div>
  );
}