import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ProgramRequirementAccordions } from "@/components/programs/ProgramRequirementAccordions";
import { getProgramBySlug } from "@/lib/serverData";

describe("ProgramRequirementAccordions", () => {
  it("lists mapped courses when group codes are nested under the group id", async () => {
    const program = await getProgramBySlug("computer-science-bs");
    expect(program).toBeTruthy();

    render(<ProgramRequirementAccordions program={program!} />);

    const majorToggle = screen.getByRole("button", { name: /Major Courses/i });
    expect(majorToggle.textContent).toMatch(/· \d+ mapped/);

    fireEvent.click(majorToggle);

    expect(screen.getByRole("link", { name: "CS 210" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "CS 110" })).toBeInTheDocument();
  });
});