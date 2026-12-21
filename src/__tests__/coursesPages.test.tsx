import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi, beforeEach } from "vitest";
import CoursesPage, { metadata as coursesMetadata } from "@/app/courses/page";
import CourseDetailPage, { generateMetadata as generateCourseMetadata } from "@/app/courses/[id]/page";
import nextConfig from "../../next.config.js";

const {
  getAllCourseSummariesMock,
  getCourseByIdMock,
  getCourseTreeMock,
  getDirectPrerequisiteIdsMock,
  getDependentCourseIdsMock,
  getCourseTreesMock,
  getCourseDetailPageDataMock,
  notFoundMock,
} = vi.hoisted(() => {
  const getCourseByIdMock = vi.fn();
  const getCourseTreeMock = vi.fn();
  const getDirectPrerequisiteIdsMock = vi.fn();
  const getDependentCourseIdsMock = vi.fn();
  return {
    getAllCourseSummariesMock: vi.fn(),
    getCourseByIdMock,
    getCourseTreeMock,
    getDirectPrerequisiteIdsMock,
    getDependentCourseIdsMock,
    getCourseTreesMock: vi.fn(),
    getCourseDetailPageDataMock: vi.fn(async (id: string) => {
      const [course, tree, directPrereqs, dependents] = await Promise.all([
        getCourseByIdMock(id),
        getCourseTreeMock(id),
        getDirectPrerequisiteIdsMock(id),
        getDependentCourseIdsMock(id),
      ]);
      return {
        course: course ?? null,
        tree: tree ?? null,
        directPrereqs: directPrereqs ?? [],
        dependents: dependents ?? [],
      };
    }),
    notFoundMock: vi.fn(),
  };
});

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => "/courses",
  useSearchParams: () => new URLSearchParams(),
  notFound: notFoundMock,
}));

vi.mock("@/features/courses/lib/courses", () => ({
  getAllCourseSummaries: getAllCourseSummariesMock,
  getCourseById: getCourseByIdMock,
  getCourseTree: getCourseTreeMock,
  getDirectPrerequisiteIds: getDirectPrerequisiteIdsMock,
  getDependentCourseIds: getDependentCourseIdsMock,
  getCourseTrees: getCourseTreesMock,
  getCourseDetailPageData: getCourseDetailPageDataMock,
}));

const searchTransferCoursesMock = vi.fn();

vi.mock("@/features/transfers/lib/searchTransferCourses", () => ({
  searchTransferCourses: (...args: unknown[]) => searchTransferCoursesMock(...args),
}));

vi.mock("@/lib/serverData", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/serverData")>();
  return {
    ...actual,
    getCatalogLastUpdated: vi.fn(async () => "2025-01-01"),
    getProgramsContainingCourse: vi.fn(async () => []),
  };
});

vi.mock("@/lib/staticSnapshots", () => ({
  getPublishedSnapshotVerifiedAt: vi.fn(async () => "2025-01-01"),
}));

vi.mock("@xyflow/react", async () => {
  const actual = await vi.importActual<typeof import("@xyflow/react")>("@xyflow/react");
  return {
    ...actual,
    ReactFlow: ({ children }: { children?: React.ReactNode }) => <div data-testid="react-flow">{children}</div>,
    Controls: () => <div data-testid="react-flow-controls" />,
    Background: () => <div data-testid="react-flow-background" />,
  };
});

describe("Courses Pages", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    searchTransferCoursesMock.mockResolvedValue([]);
  });

  describe("/courses hub route", () => {
    it("allows indexing by inheriting deployment-aware robots", () => {
      expect(coursesMetadata.robots).toBeUndefined();
      expect(coursesMetadata.alternates?.canonical).toBe("/courses");
    });

    it("renders heading, interactive explorer, and crawlable directory grouped by subject", async () => {
      getAllCourseSummariesMock.mockResolvedValueOnce([
        { catalog_course_id: "CS110", title: "Introduction to Computer Science" },
        { catalog_course_id: "CS210", title: "Intro to Software Development" },
        { catalog_course_id: "IT140", title: "Introduction to Scripting" },
      ]);

      const page = await CoursesPage();
      render(page);

      expect(
        screen.getByRole("heading", { name: "SNHU Courses & Prerequisites", level: 1 }),
      ).toBeInTheDocument();
      expect(screen.getByRole("heading", { name: "Course Catalog Directory", level: 2 })).toBeInTheDocument();

      expect(screen.getByRole("button", { name: /CS.*2 courses/i })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /IT.*1 course/i })).toBeInTheDocument();

      const user = userEvent.setup();
      await user.click(screen.getByRole("button", { name: /CS.*2 courses/i }));

      const cs110Link = screen.getByRole("link", { name: /CS110/i });
      expect(cs110Link).toHaveAttribute("href", "/courses/CS110");
      await user.click(screen.getByRole("button", { name: /IT.*1 course/i }));
      const it140Link = screen.getByRole("link", { name: /IT140/i });
      expect(it140Link).toHaveAttribute("href", "/courses/IT140");
    }, 15000);
  });

  describe("/courses/[id] detail route", () => {
    const sampleCourse = {
      title: "Data Structures and Algorithms",
      pid: "1001",
      catalog_course_id: "CS300",
      description: "Analysis and design of data structures.",
      academic_level: "Undergraduate",
      credits: "3",
      subject_code: "CS",
    };

    const sampleTree = {
      course_id: "CS300",
      name: "Data Structures and Algorithms",
      prerequisites: [
        {
          course_id: "CS260",
          name: "Data Structures",
        },
      ],
    };

    it("generates canonical metadata targeting /courses/[id]", async () => {
      getCourseByIdMock.mockResolvedValueOnce(sampleCourse);

      const metadata = await generateCourseMetadata({ params: Promise.resolve({ id: "cs300" }) });
      expect(metadata.title).toBe("CS300 (Data Structures and Algorithms) Prerequisites");
      expect(metadata.alternates?.canonical).toBe("/courses/CS300");
      expect(metadata.robots).toBeUndefined();
    });

    it("renders course details, crawlable prerequisite tree, dependents, and graph", async () => {
      getCourseByIdMock.mockResolvedValueOnce(sampleCourse);
      getCourseTreeMock.mockResolvedValueOnce(sampleTree);
      getDirectPrerequisiteIdsMock.mockResolvedValueOnce(["CS260"]);
      getDependentCourseIdsMock.mockResolvedValueOnce(["CS330", "CS350"]);

      const page = await CourseDetailPage({ params: Promise.resolve({ id: "cs300" }) });
      render(page);

      expect(screen.getByRole("heading", { name: "Data Structures and Algorithms", level: 1 })).toBeInTheDocument();
      expect(screen.getAllByText("CS300").length).toBeGreaterThan(0);
      expect(screen.getByText(/Undergraduate/)).toBeInTheDocument();
      expect(screen.getByText(/3 credits/)).toBeInTheDocument();
      expect(screen.getByText("Analysis and design of data structures.")).toBeInTheDocument();

      // Prerequisite tree
      expect(screen.getByRole("heading", { name: "Prerequisite Tree", level: 2 })).toBeInTheDocument();
      const cs260Link = screen.getByRole("link", { name: "CS260" });
      expect(cs260Link).toHaveAttribute("href", "/courses/CS260");

      // Dependents
      expect(screen.getByRole("heading", { name: "This Course Is Also a Prerequisite For", level: 2 })).toBeInTheDocument();
      expect(screen.getByRole("link", { name: "CS330" })).toHaveAttribute("href", "/courses/CS330");
      expect(screen.getByRole("link", { name: "CS350" })).toHaveAttribute("href", "/courses/CS350");

      // Interactive graph
      expect(screen.getByRole("region", { name: "Interactive prerequisite graph for CS300" })).toBeInTheDocument();

      // Disclaimer
      expect(screen.getByText("Unofficial — For Informational Purposes Only")).toBeInTheDocument();
    }, 15000);

    it("safely serializes JSON-LD without literal script breakout tags", async () => {
      getCourseByIdMock.mockResolvedValueOnce({
        ...sampleCourse,
        description: "Course with </script><script>alert(1)</script> injection.",
      });
      getCourseTreeMock.mockResolvedValueOnce(sampleTree);
      getDirectPrerequisiteIdsMock.mockResolvedValueOnce([]);
      getDependentCourseIdsMock.mockResolvedValueOnce([]);

      const page = await CourseDetailPage({ params: Promise.resolve({ id: "cs300" }) });
      const { container } = render(page);

      const scripts = Array.from(container.querySelectorAll("script[type='application/ld+json']"));
      expect(scripts.length).toBeGreaterThan(0);
      for (const script of scripts) {
        expect(script.innerHTML).not.toContain("</script>");
        expect(script.innerHTML).not.toContain("<script>");
      }
      expect(scripts.some((s) => s.innerHTML.includes("\\u003c/script>"))).toBe(true);
    });

    it("uses singular copy for one mapped third-party option", async () => {
      getCourseByIdMock.mockResolvedValueOnce(sampleCourse);
      getCourseTreeMock.mockResolvedValueOnce(sampleTree);
      getDirectPrerequisiteIdsMock.mockResolvedValueOnce(["CS260"]);
      getDependentCourseIdsMock.mockResolvedValueOnce([]);
      searchTransferCoursesMock.mockResolvedValueOnce([
        { courseNumber: "CS300", optionCount: 1 },
      ]);

      const page = await CourseDetailPage({ params: Promise.resolve({ id: "cs300" }) });
      render(page);

      expect(screen.getByText(/1 mapped third-party option for CS300/i)).toBeInTheDocument();
    });

    it("uses plural copy for multiple mapped third-party options", async () => {
      getCourseByIdMock.mockResolvedValueOnce(sampleCourse);
      getCourseTreeMock.mockResolvedValueOnce(sampleTree);
      getDirectPrerequisiteIdsMock.mockResolvedValueOnce(["CS260"]);
      getDependentCourseIdsMock.mockResolvedValueOnce([]);
      searchTransferCoursesMock.mockResolvedValueOnce([
        { courseNumber: "CS300", optionCount: 2 },
      ]);

      const page = await CourseDetailPage({ params: Promise.resolve({ id: "cs300" }) });
      render(page);

      expect(screen.getByText(/2 mapped third-party options for CS300/i)).toBeInTheDocument();
    });

    it("calls notFound when course does not exist", async () => {
      getCourseByIdMock.mockResolvedValueOnce(null);
      getCourseTreeMock.mockResolvedValueOnce(null);
      getDirectPrerequisiteIdsMock.mockResolvedValueOnce([]);
      getDependentCourseIdsMock.mockResolvedValueOnce([]);
      notFoundMock.mockImplementationOnce(() => {
        throw new Error("NEXT_NOT_FOUND");
      });

      await expect(
        CourseDetailPage({ params: Promise.resolve({ id: "UNKNOWN999" }) }),
      ).rejects.toThrow("NEXT_NOT_FOUND");
      expect(notFoundMock).toHaveBeenCalled();
    });
  });

  describe("Internal compatibility redirect", () => {
    it("configures permanent HTTP 308 redirect from /course/:id to /courses/:id", async () => {
      const redirects = await nextConfig.redirects();
      const courseRedirect = redirects.find(
        (r: { source: string; destination: string; permanent: boolean }) =>
          r.source === "/course/:id",
      );

      expect(courseRedirect).toBeDefined();
      expect(courseRedirect).toEqual({
        source: "/course/:id",
        destination: "/courses/:id",
        permanent: true,
      });
    });
  });
});
