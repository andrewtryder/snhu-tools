import { render, screen, within, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import { AppHeader } from "@/components/AppHeader";

const pushMock = vi.fn();

// Mock next/navigation
vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: pushMock,
  }),
  usePathname: () => "/",
}));

describe("AppHeader Component", () => {
  it("renders text-only brand title with SNHU Tools identity", () => {
    render(<AppHeader />);
    const homeLink = screen.getByRole("link", { name: /SNHU Tools home/i });
    expect(homeLink).toBeInTheDocument();
    expect(homeLink).toHaveTextContent("SNHU");
    expect(homeLink).toHaveTextContent("Tools");
  });

  it("renders all four primary navigation links in desktop navigation", () => {
    render(<AppHeader />);
    const desktopNav = screen.getByRole("navigation", { name: "Main navigation" });
    const links = within(desktopNav);
    expect(links.getByRole("link", { name: "Programs" })).toHaveAttribute("href", "/programs");
    expect(links.getByRole("link", { name: "Courses" })).toHaveAttribute("href", "/courses");
    expect(links.getByRole("link", { name: "Transfers" })).toHaveAttribute("href", "/transfers");
    expect(links.getByRole("link", { name: "About" })).toHaveAttribute("href", "/about");
  });

  it("renders mobile hamburger menu button", () => {
    render(<AppHeader />);
    const hamburgerButton = screen.getByRole("button", { name: /Open menu and search/i });
    expect(hamburgerButton).toBeInTheDocument();
  });

  it("opens mobile navigation drawer when hamburger is clicked", async () => {
    const user = userEvent.setup();
    render(<AppHeader />);
    const hamburgerButton = screen.getByRole("button", { name: /Open menu and search/i });
    await user.click(hamburgerButton);

    // The drawer is rendered via a portal, so we check document.body
    await waitFor(() => {
      expect(screen.getByRole("dialog", { name: "Mobile navigation" })).toBeInTheDocument();
    });

    const drawer = screen.getByRole("dialog", { name: "Mobile navigation" });
    const drawerNav = within(drawer).getByRole("navigation", { name: "Mobile navigation" });

    const programsLink = drawerNav.querySelector('a[href="/programs"]');
    const coursesLink = drawerNav.querySelector('a[href="/courses"]');
    const transfersLink = drawerNav.querySelector('a[href="/transfers"]');
    const aboutLink = drawerNav.querySelector('a[href="/about"]');
    
    expect(programsLink).toBeInTheDocument();
    expect(coursesLink).toBeInTheDocument();
    expect(transfersLink).toBeInTheDocument();
    expect(aboutLink).toBeInTheDocument();
  });

  it("indicates the active navigation section on desktop", () => {
    const { rerender } = render(<AppHeader currentPage="programs" />);
    const desktopNav = screen.getByRole("navigation", { name: "Main navigation" });
    expect(within(desktopNav).getByRole("link", { name: "Programs" })).toHaveAttribute("aria-current", "page");

    rerender(<AppHeader currentPage="courses" />);
    expect(within(desktopNav).getByRole("link", { name: "Courses" })).toHaveAttribute("aria-current", "page");

    rerender(<AppHeader currentPage="transfers" />);
    expect(within(desktopNav).getByRole("link", { name: "Transfers" })).toHaveAttribute("aria-current", "page");

    rerender(<AppHeader currentPage="about" />);
    expect(within(desktopNav).getByRole("link", { name: "About" })).toHaveAttribute("aria-current", "page");
  });

  it("does not highlight Programs as active on homepage", () => {
    render(<AppHeader />);
    const desktopNav = screen.getByRole("navigation", { name: "Main navigation" });
    const programsLink = within(desktopNav).getByRole("link", { name: "Programs" });
    expect(programsLink).not.toHaveAttribute("aria-current", "page");
  });

  it("renders global search input field", async () => {
    const user = userEvent.setup();
    render(<AppHeader />);
    const searchInputs = screen.getAllByRole("combobox", {
      name: /Search SNHU programs, courses, and transfer options/i,
    });
    if (searchInputs.length === 0) {
      await user.click(screen.getByRole("button", { name: /Open menu and search/i }));
      await waitFor(() => {
        expect(
          screen.getByRole("combobox", { name: /Search SNHU programs, courses, and transfer options/i }),
        ).toBeInTheDocument();
      });
    }
    expect(
      screen.getAllByRole("combobox", {
        name: /Search SNHU programs, courses, and transfer options/i,
      }).length,
    ).toBeGreaterThanOrEqual(1);
    const allInputs = screen.getAllByRole("combobox", {
      name: /Search SNHU programs, courses, and transfer options/i,
    });
    const desktopSearch = allInputs.find(
      (input) => input.getAttribute("placeholder") === "Search programs, courses, or transfer options...",
    );
    expect(desktopSearch).toBeInTheDocument();
  });

  it("submits plain search query to /search instead of /programs", async () => {
    pushMock.mockClear();

    const user = userEvent.setup();
    render(<AppHeader />);
    // Use the desktop search input (the one with default placeholder)
    const searchInputs = screen.getAllByRole("combobox", {
      name: /Search SNHU programs, courses, and transfer options/i,
    });
    const desktopSearch = searchInputs.find(input => 
      input.getAttribute("placeholder") === "Search programs, courses, or transfer options..."
    )!;
    await user.type(desktopSearch, "CS210");
    await user.keyboard("{Enter}");

    expect(pushMock).toHaveBeenCalledWith("/search?q=CS210");
    expect(pushMock).not.toHaveBeenCalledWith(expect.stringContaining("/programs"));
  });

  it("does not render Browse Programs button", () => {
    render(<AppHeader />);
    expect(screen.queryByRole("button", { name: /Browse Programs/i })).not.toBeInTheDocument();
  });

  it("opens mobile drawer on Cmd+K when desktop search input is not visible", async () => {
    const originalOffsetParent = Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      "offsetParent",
    );

    Object.defineProperty(HTMLInputElement.prototype, "offsetParent", {
      configurable: true,
      get() {
        const el = this as HTMLInputElement;
        const desktopWrapper = el.closest(".lg\\:max-w-md");
        if (desktopWrapper) {
          return null;
        }
        return el.parentElement;
      },
    });

    const user = userEvent.setup();
    render(<AppHeader />);

    await user.keyboard("{Meta>}k{/Meta}");

    await waitFor(() => {
      expect(screen.getByRole("dialog", { name: "Mobile navigation" })).toBeInTheDocument();
    });

    const drawer = screen.getByRole("dialog", { name: "Mobile navigation" });
    await waitFor(() => {
      const drawerSearch = within(drawer).getByRole("combobox", {
        name: /Search SNHU programs, courses, and transfer options/i,
      });
      expect(drawerSearch).toHaveFocus();
    });

    if (originalOffsetParent) {
      Object.defineProperty(HTMLInputElement.prototype, "offsetParent", originalOffsetParent);
    }
  });
});