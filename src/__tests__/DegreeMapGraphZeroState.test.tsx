import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { DegreeMapGraph } from "@/components/graph/DegreeMapGraph";
import type { CourseNodeData, PrerequisiteEdgeData } from "@/types/program";

vi.mock("@xyflow/react", async () => {
  const actual = await vi.importActual<typeof import("@xyflow/react")>("@xyflow/react");
  return {
    ...actual,
    ReactFlow: () => <div data-testid="react-flow-mock" />,
    Background: () => null,
    Controls: () => null,
  };
});

describe("DegreeMapGraph zero critical path UI", () => {
  it("omits critical-path toolbar control when there are no critical courses", () => {
    const nodes: CourseNodeData[] = [
      {
        id: "a",
        code: "CS100",
        title: "Intro",
        credits: 3,
        groupCode: "g1",
        groupName: "Core",
        groupCategory: "core",
        prerequisites: [],
        corequisites: [],
      },
      {
        id: "b",
        code: "CS200",
        title: "Next",
        credits: 3,
        groupCode: "g1",
        groupName: "Core",
        groupCategory: "core",
        prerequisites: ["a"],
        corequisites: [],
      },
    ];
    const edges: PrerequisiteEdgeData[] = [
      { id: "e1", source: "a", target: "b", type: "prerequisite" },
    ];

    render(<DegreeMapGraph nodesData={nodes} edgesData={edges} programTitle="Test Program" />);

    expect(screen.queryByRole("button", { name: /Critical \(\d+\)/i })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Starting/i })).toBeInTheDocument();
  });
});