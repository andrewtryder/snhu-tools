import { AppHeader } from "@/components/AppHeader";
import { AppFooter } from "@/components/AppFooter";

export default function CoursesLoading() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <AppHeader currentPage="courses" />
      <main id="main-content" className="flex-1 mx-auto w-full max-w-[var(--spacing-container-max)] px-4 py-8 md:px-8 animate-pulse space-y-8">
        <div className="mx-auto h-10 w-80 max-w-full rounded-md bg-surface-container-high" />
        <div className="h-36 rounded-xl border border-surface-variant bg-surface-container-low" />
        <div className="space-y-3 pt-8 border-t border-surface-variant">
          <div className="h-8 w-56 rounded-md bg-surface-container-high" />
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="h-14 rounded-xl bg-surface-container-low" />
          ))}
        </div>
      </main>
      <AppFooter lastUpdated={null} snapshotVerifiedAt={null} />
    </div>
  );
}