import React from "react";
import Link from "next/link";
import { AppHeader } from "@/components/AppHeader";
import { AppFooter } from "@/components/AppFooter";
import { Card } from "@/components/ui/Card";
import { getCatalogLastUpdated } from "@/lib/serverData";
import { getPublishedSnapshotVerifiedAt } from "@/lib/staticSnapshots";

export const metadata = {
  title: "About SNHU Tools | Unofficial Degree Planning Tools",
  description: "Learn about SNHU Tools, unofficial degree-planning, course-prerequisite, and transfer-equivalency tools for Southern New Hampshire University students.",
};

export default async function AboutPage() {
  const [lastUpdated, snapshotVerifiedAt] = await Promise.all([
    getCatalogLastUpdated(),
    getPublishedSnapshotVerifiedAt(),
  ]);
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <AppHeader currentPage="about" />
      <main id="main-content" className="flex-1">
        <div className="mx-auto w-full max-w-[var(--spacing-container-max)] space-y-8 px-4 py-8 md:px-8">
          <div className="max-w-3xl space-y-3">
            <h1 className="font-[family-name:var(--font-headline)] text-2xl font-extrabold text-primary sm:text-3xl">
              About SNHU Tools
            </h1>
            <p className="text-sm leading-relaxed text-on-surface-variant">
              SNHU Tools is an unofficial planning and visualization toolkit that helps students explore how degree requirements, course prerequisites, and transfer equivalencies fit together.
            </p>
          </div>

          <div className="max-w-3xl space-y-6 text-sm leading-relaxed text-on-surface-variant">
            <section className="space-y-2">
              <h2 className="text-lg font-bold text-on-surface">Why This Site Exists</h2>
              <p>
                As an SNHU graduate, I know that understanding how required courses, electives, concentrations, and prerequisites fit together can be difficult. This site makes published catalog information easier to explore visually while keeping the source material in view.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-on-surface">How It Works</h2>
              <p>
                Program and course information is synchronized from SNHU&apos;s published catalog. Requirement groups are shown as a readable list, and known prerequisite and corequisite relationships are rendered in an interactive graph. Some relationships may not appear when source rules are prose-based, incomplete, or cannot be expressed as course-to-course edges.
              </p>
            </section>

            <Card className="border-amber-300 bg-amber-50/50 space-y-2">
              <h2 className="text-lg font-bold text-amber-900">Important Disclaimer</h2>
              <p className="text-amber-800">
                This site is unofficial and is not affiliated with or endorsed by SNHU. It is not an official degree audit, and the graph is not an official semester-by-semester course sequence. Verify requirements with the official catalog and an academic advisor.
                <br /><br />
                <a
                  href="https://www.snhu.edu/admission/academic-catalogs"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-amber-800 hover:underline"
                >
                  View SNHU&apos;s Official Academic Catalog
                </a>
              </p>
            </Card>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-on-surface">Related SNHU Tools</h2>
              <p>
                SNHU Tools brings together unofficial planning tools that complement each other:
              </p>
              <ul className="list-disc space-y-1 pl-5">
                <li>
                  <Link className="font-semibold text-primary hover:underline" href="/programs">
                    Degree Maps
                  </Link>{" "}
                  puts courses into program-level context with requirements and prerequisite graphs.
                </li>
                <li>
                  <Link className="font-semibold text-primary hover:underline" href="/courses">
                    Course Prerequisites
                  </Link>{" "}
                  explores individual course dependency chains.
                </li>
                <li>
                  <Link className="font-semibold text-primary hover:underline" href="/transfers">
                    Transfer Equivalencies
                  </Link>{" "}
                  explores accepted transfer mappings.
                </li>
              </ul>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-on-surface">Open Source &amp; Data</h2>
              <p>
                This project is open source and maintained by Andrew Ryder. You may find the{" "}
                <a
                  className="font-semibold text-primary hover:underline"
                  href="https://github.com/andrewtryder/snhu-tools"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  source code here
                </a>{" "}
                and my{" "}
                <a
                  className="font-semibold text-primary hover:underline"
                  href="https://www.andrewtryder.com"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  personal site here
                </a>
                .
              </p>
            </section>
          </div>
        </div>
      </main>
      <AppFooter lastUpdated={lastUpdated} snapshotVerifiedAt={snapshotVerifiedAt} />
    </div>
  );
}
