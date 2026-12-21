import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ProgramDirectory } from "@/components/programs/ProgramDirectory";
import type { DegreeProgram } from "@/types/program";

const samplePrograms: DegreeProgram[] = [
  {
    slug: "computer-science-bs",
    title: "Computer Science (BS)",
    credential: "Bachelor of Science",
    degreeLevel: "BS",
    description: "Sample program description for testing.",
    catalogYear: "2024-2025",
    totalCredits: 120,
    requiredCourseCount: 10,
    electiveCredits: null,
    estimatedDuration: "4 Years",
    sourceCatalogUrl: null,
    sourceName: "SNHU Catalog",
    groups: [],
    nodes: [],
    edges: [],
  },
  {
    slug: "educational-leadership-edd-doctoral-research",
    title: "Educational Leadership (EdD)",
    credential: "Doctoral (Research)",
    degreeLevel: "Doctoral",
    description: "EdD sample program.",
    catalogYear: "2024-2025",
    totalCredits: 60,
    requiredCourseCount: 12,
    electiveCredits: null,
    estimatedDuration: "3 Years",
    sourceCatalogUrl: null,
    sourceName: "SNHU Catalog",
    groups: [],
    nodes: [],
    edges: [],
  },
];

describe("ProgramDirectory program cards", () => {
  it("exposes one link tab stop per program card", () => {
    render(
      <ProgramDirectory
        title="All Programs"
        description="Test"
        level="all"
        programs={samplePrograms}
      />,
    );

    const programLinks = screen
      .getAllByRole("link")
      .filter((link) => link.getAttribute("href") === "/programs/computer-science-bs");

    expect(programLinks).toHaveLength(1);
    expect(programLinks[0]).toHaveClass("after:absolute");
    expect(screen.queryByRole("link", { name: /View Computer Science/i })).not.toBeInTheDocument();
  });

  it("renders a single credential-level filter control and shows EdD for EdD programs", () => {
    render(
      <ProgramDirectory
        title="All Programs"
        description="Test"
        level="all"
        programs={samplePrograms}
      />,
    );

    expect(
      screen.getAllByRole("navigation", { name: "Filter programs by credential level" }),
    ).toHaveLength(1);
    expect(screen.getByText("EdD")).toBeInTheDocument();
  });
});