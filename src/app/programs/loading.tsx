import { AppHeader } from "@/components/AppHeader";
import { AppFooter } from "@/components/AppFooter";

export default function ProgramsLoading() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <AppHeader currentPage="programs" />
      <main id="main-content" className="flex-1 mx-auto w-full max-w-[var(--spacing-container-max)] px-4 py-8 md:px-8 space-y-6 animate-pulse">
        <div className="h-8 w-64 rounded-md bg-surface-container-high" />
        <div className="h-11 w-full max-w-xl rounded-lg bg-surface-container-high" />
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="h-48 rounded-xl border border-surface-variant bg-surface-container-low" />
          ))}
        </div>
      </main>
      <AppFooter lastUpdated={null} snapshotVerifiedAt={null} />
    </div>
  );
}