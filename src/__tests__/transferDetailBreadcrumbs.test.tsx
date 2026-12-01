import { render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import CourseTransferPage, {
  generateMetadata as generateCourseMetadata,
} from "@/app/transfers/courses/[courseNumber]/page";
import SubjectPage, {
  generateMetadata as generateSubjectMetadata,
} from "@/app/transfers/subjects/[subject]/page";
import LevelPage, {
  generateMetadata as generateLevelMetadata,
} from "@/app/transfers/levels/[level]/page";
import OrganizationPage, {
  generateMetadata as generateOrganizationMetadata,
} from "@/app/transfers/organizations/[organization]/page";
import { getSiteUrl } from "@/lib/siteUrl";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => "/transfers",
  useSearchParams: () => new URLSearchParams(),
  notFound: () => {
    throw new Error("NEXT_NOT_FOUND");
  },
}));

type GraphNode = {
  "@type"?: string;
  itemListElement?: Array<{
    "@type"?: string;
    position?: number;
    name?: unknown;
    item?: unknown;
  }>;
};

function extractJsonLdGraph(container: HTMLElement): GraphNode[] {
  const script = container.querySelector('script[type="application/ld+json"]');
  expect(script).toBeTruthy();
  const parsed = JSON.parse(script!.textContent || "{}") as { "@graph"?: GraphNode[] };
  expect(Array.isArray(parsed["@graph"])).toBe(true);
  return parsed["@graph"]!;
}

describe("Transfer detail BreadcrumbList JSON-LD", () => {
  const siteUrl = getSiteUrl();

  it.each([
    {
      label: "course detail (/transfers/courses/acc201)",
      expectedPath: "/transfers/courses/acc201",
      expectedName: "ACC201",
      renderPage: () => CourseTransferPage({ params: Promise.resolve({ courseNumber: "acc201" }) }),
      getMetadata: () => generateCourseMetadata({ params: Promise.resolve({ courseNumber: "acc201" }) }),
    },
    {
      label: "subject detail (/transfers/subjects/acc)",
      expectedPath: "/transfers/subjects/acc",
      expectedName: "ACC",
      renderPage: () => SubjectPage({ params: Promise.resolve({ subject: "acc" }) }),
      getMetadata: () => generateSubjectMetadata({ params: Promise.resolve({ subject: "acc" }) }),
    },
    {
      label: "level detail (/transfers/levels/graduate)",
      expectedPath: "/transfers/levels/graduate",
      expectedName: "Graduate",
      renderPage: () => LevelPage({ params: Promise.resolve({ level: "graduate" }) }),
      getMetadata: () => generateLevelMetadata({ params: Promise.resolve({ level: "graduate" }) }),
    },
    {
      label: "organization detail (/transfers/organizations/aci-learning)",
      expectedPath: "/transfers/organizations/aci-learning",
      expectedName: "ACI Learning",
      renderPage: () =>
        OrganizationPage({ params: Promise.resolve({ organization: "aci-learning" }) }),
      getMetadata: () =>
        generateOrganizationMetadata({ params: Promise.resolve({ organization: "aci-learning" }) }),
    },
  ])("includes canonical item on last BreadcrumbList item for $label", async ({
    expectedPath,
    expectedName,
    renderPage,
    getMetadata,
  }) => {
    const metadata = await getMetadata();
    const expectedCanonical = `${siteUrl}${expectedPath}`;
    expect(metadata.alternates?.canonical).toBe(expectedCanonical);

    const element = await renderPage();
    const { container } = render(element);
    const graph = extractJsonLdGraph(container);

    const itemList = graph.find((node) => node["@type"] === "ItemList");
    expect(itemList).toBeDefined();

    const breadcrumbList = graph.find((node) => node["@type"] === "BreadcrumbList");
    expect(breadcrumbList).toBeDefined();
    expect(breadcrumbList?.itemListElement).toHaveLength(3);

    for (const crumb of breadcrumbList!.itemListElement!) {
      expect(typeof crumb.name).toBe("string");
      expect((crumb.name as string).trim().length).toBeGreaterThan(0);
      expect(typeof crumb.item).toBe("string");
      expect((crumb.item as string).trim().length).toBeGreaterThan(0);
    }

    expect(breadcrumbList!.itemListElement![0]).toEqual({
      "@type": "ListItem",
      position: 1,
      name: "Home",
      item: siteUrl,
    });
    expect(breadcrumbList!.itemListElement![1]).toEqual({
      "@type": "ListItem",
      position: 2,
      name: "Transfers",
      item: `${siteUrl}/transfers`,
    });
    expect(breadcrumbList!.itemListElement![2]).toEqual({
      "@type": "ListItem",
      position: 3,
      name: expectedName,
      item: metadata.alternates?.canonical,
    });
  });
});
