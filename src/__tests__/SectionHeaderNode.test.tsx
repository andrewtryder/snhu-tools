import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SectionHeaderNode } from "@/components/graph/SectionHeaderNode";

describe("SectionHeaderNode", () => {
  it("uses light text classes on non-disclaimer canvas headers", () => {
    const { container } = render(
      <SectionHeaderNode
        id="section-major"
        data={{
          title: "Major Courses",
          sectionKind: "swimlane",
        }}
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        {...({} as any)}
      />,
    );

    const heading = screen.getByRole("heading", { name: "Major Courses" });
    expect(heading.className).toContain("text-slate-200");
    expect(container.querySelector(".border-slate-700")).toBeInTheDocument();
  });

  it("keeps readable dark text on disclaimer nodes", () => {
    render(
      <SectionHeaderNode
        id="section-disclaimer"
        data={{
          title: "Disclaimer",
          sectionKind: "disclaimer",
          sourceText: "Verify with your advisor.",
        }}
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        {...({} as any)}
      />,
    );

    const heading = screen.getByRole("heading", { name: "Disclaimer" });
    expect(heading.className).toContain("text-on-surface");
    expect(heading.className).not.toContain("text-slate-200");
  });
});