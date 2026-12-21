import React from "react";
import Link from "next/link";
import { AppHeader } from "@/components/AppHeader";
import { AppFooter } from "@/components/AppFooter";
import { SearchXIcon, ArrowLeftIcon } from "lucide-react";
import { getCatalogLastUpdated } from "@/lib/serverData";
import { getPublishedSnapshotVerifiedAt } from "@/lib/staticSnapshots";

export default async function NotFound() {
  const [lastUpdated, snapshotVerifiedAt] = await Promise.all([
    getCatalogLastUpdated(),
    getPublishedSnapshotVerifiedAt(),
  ]);

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <AppHeader />

      <main id="main-content" className="flex-1 flex items-center justify-center p-4">
        <div className="mx-auto w-full max-w-md rounded-xl border border-dashed border-outline-variant bg-surface-container-low p-8 text-center space-y-4">
          <div className="mx-auto inline-flex rounded-full bg-surface-container p-3 text-outline">
            <SearchXIcon className="h-10 w-10" />
          </div>

          <h1 className="font-[family-name:var(--font-headline)] text-xl font-bold text-on-surface">
            Degree Program Not Found
          </h1>

          <p className="text-xs text-on-surface-variant leading-relaxed">
            We couldn&apos;t find that degree program in the current catalog snapshot.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-2 pt-2">
            <Link
              href="/programs"
              className="inline-flex items-center justify-center rounded-md border border-primary bg-primary px-4 py-2 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
            >
              Browse All Programs
            </Link>
            <Link
              href="/"
              prefetch={false}
              className="inline-flex items-center justify-center rounded-md border border-outline-variant bg-surface-container-low px-4 py-2 text-sm font-semibold text-on-surface transition-colors hover:bg-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
            >
              <ArrowLeftIcon className="mr-1 h-4 w-4" /> Return Home
            </Link>
          </div>
        </div>
      </main>

      <AppFooter lastUpdated={lastUpdated} snapshotVerifiedAt={snapshotVerifiedAt} />
    </div>
  );
}
