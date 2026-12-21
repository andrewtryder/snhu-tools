import { describe, expect, it } from "vitest";
import { normalizeTransferSubjectPrefix } from "@/features/transfers/lib/subjectPrefix";

describe("normalizeTransferSubjectPrefix", () => {
  it("groups lab courses under letter prefix", () => {
    expect(normalizeTransferSubjectPrefix("BIO120L")).toBe("BIO");
    expect(normalizeTransferSubjectPrefix("CHM120L")).toBe("CHM");
    expect(normalizeTransferSubjectPrefix("PHY101L")).toBe("PHY");
  });

  it("leaves clean subject codes unchanged", () => {
    expect(normalizeTransferSubjectPrefix("CS")).toBe("CS");
    expect(normalizeTransferSubjectPrefix("MAT")).toBe("MAT");
  });
});