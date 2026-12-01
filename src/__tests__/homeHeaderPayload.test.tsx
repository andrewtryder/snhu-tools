import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";
import HomePage from "@/app/page";
import { fixturePrograms } from "@/data/fixturePrograms";

const appHeaderSpy = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => "/",
}));

vi.mock("@/components/AppHeader", () => ({
  AppHeader: (props: unknown) => {
    appHeaderSpy(props);
    return <header data-testid="app-header">AppHeader</header>;
  },
}));

vi.mock("@/lib/serverData", () => ({
  getPrograms: vi.fn(async () => fixturePrograms),
  getCatalogLastUpdated: vi.fn(async () => null),
}));

vi.mock("@/lib/staticSnapshots", () => ({
  getPublishedSnapshotVerifiedAt: () => null,
}));

describe("homepage header payload", () => {
  beforeEach(() => {
    appHeaderSpy.mockClear();
  });

  it("passes only lightweight program directory fields to the header", async () => {
    render(await HomePage());
    expect(screen.getByTestId("app-header")).toBeInTheDocument();

    const headerProps = appHeaderSpy.mock.calls.at(-1)?.[0] as
      | { initialPrograms?: Array<Record<string, unknown>>; currentPage?: string }
      | undefined;

    expect(headerProps?.currentPage).toBe("home");
    expect(headerProps?.initialPrograms).toHaveLength(fixturePrograms.length);

    const firstProgram = headerProps?.initialPrograms?.[0];
    expect(firstProgram).toEqual({
      slug: fixturePrograms[0].slug,
      title: fixturePrograms[0].title,
      credential: fixturePrograms[0].credential,
      degreeLevel: fixturePrograms[0].degreeLevel,
      catalogYear: fixturePrograms[0].catalogYear,
    });
    expect(Object.keys(firstProgram ?? {}).sort()).toEqual(
      ["slug", "title", "credential", "degreeLevel", "catalogYear"].sort(),
    );
  });
});
