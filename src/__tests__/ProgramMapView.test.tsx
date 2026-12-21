import { render, screen, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { ProgramMapView } from "@/components/programs/ProgramMapView";
import type { CourseNodeData, PrerequisiteEdgeData } from "@/types/program";

vi.mock("@/components/graph/DynamicDegreeMapGraph", () => ({
  DynamicDegreeMapGraph: () => <div data-testid="degree-map-graph">map</div>,
}));

vi.mock("@/components/programs/ProgramCourseInventory", () => ({
  ProgramCourseInventory: () => <div data-testid="course-inventory">list</div>,
}));

const nodes: CourseNodeData[] = [
  {
    id: "CS110",
    code: "CS 110",
    title: "Intro",
    credits: 3,
    groupCode: "core",
    groupName: "Core",
    groupCategory: "core",
  },
];

const edges: PrerequisiteEdgeData[] = [];

function mockMatchMedia(matches: boolean) {
  return vi.fn().mockImplementation((query: string) => ({
    matches: query.includes("767") ? matches : false,
    media: query,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }));
}

describe("ProgramMapView", () => {
  const originalMatchMedia = window.matchMedia;

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    window.matchMedia = originalMatchMedia;
  });

  it("reads matchMedia only in a mount effect (not during useState init)", () => {
    const matchMediaSpy = vi.fn().mockImplementation(mockMatchMedia(false));
    window.matchMedia = matchMediaSpy;

    render(
      <ProgramMapView
        nodesData={nodes}
        edgesData={edges}
        programTitle="Test Program"
        courseDescriptions={{}}
      />,
    );

    expect(matchMediaSpy).toHaveBeenCalledTimes(1);
    expect(matchMediaSpy.mock.calls[0]?.[0]).toContain("767");
  });

  it("switches to list view on mobile after mount effect", async () => {
    window.matchMedia = mockMatchMedia(true);

    render(
      <ProgramMapView
        nodesData={nodes}
        edgesData={edges}
        programTitle="Test Program"
        courseDescriptions={{}}
      />,
    );

    await waitFor(() => {
      expect(screen.getByTestId("course-inventory")).toBeInTheDocument();
    });
    expect(screen.queryByTestId("degree-map-graph")).not.toBeInTheDocument();
  });

  it("keeps map view on desktop after mount effect", async () => {
    window.matchMedia = mockMatchMedia(false);

    render(
      <ProgramMapView
        nodesData={nodes}
        edgesData={edges}
        programTitle="Test Program"
        courseDescriptions={{}}
      />,
    );

    expect(screen.getByTestId("degree-map-graph")).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByTestId("degree-map-graph")).toBeInTheDocument();
    });
    expect(screen.queryByTestId("course-inventory")).not.toBeInTheDocument();
  });
});