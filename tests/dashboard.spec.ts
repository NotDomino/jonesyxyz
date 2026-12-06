import { test, expect } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { join } from "node:path";

const shotDir = process.env.SHOT_DIR || "";

async function maybeShot(page: import("@playwright/test").Page, name: string) {
  if (!shotDir) return;
  mkdirSync(shotDir, { recursive: true });
  await page.waitForTimeout(280);
  await page.screenshot({ path: join(shotDir, `${name}.png`), fullPage: false });
}

test.describe("jonesy.xyz 2012 Xbox 360 Metro Dashboard", () => {
  test("desktop flow: home tiles, peeking tabs, projects dossier, lab, social, settings dark mode, guide", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });

    await page.route("**/api/bmo-status", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          state: "standby",
          botName: "BMO",
          lavalinkOnline: true,
          guildCount: 0,
          activeStreams: 0,
          uptime: "2h 14m",
          checkedAt: "2026-12-06T09:20:00.000Z",
        }),
      });
    });

    await page.setViewportSize({ width: 1366, height: 840 });
    await page.goto("/");

    // Initial state: Home pivot in 2012 Metro Silver
    await expect(page.getByTestId("active-pivot")).toHaveAttribute("data-active-pivot", "home");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "silver");
    await expect(page.getByTestId("home-tile-hero")).toContainText("The Cube");
    await expect(page.getByTestId("topbar-bmo-chip")).toContainText("BMO: standby");
    await expect(page.getByTestId("peek-next-projects")).toBeVisible();
    await maybeShot(page, "01-home-silver");

    // Click right peeking strip to slide into Projects
    await page.getByTestId("peek-next-projects").click();
    await expect(page.getByTestId("active-pivot")).toHaveAttribute("data-active-pivot", "projects");
    await maybeShot(page, "02-projects-grid");

    // Open WikiEdge dossier from Projects tile
    await page.getByTestId("project-tile-wikiedge").click();
    const detailDialog = page.getByTestId("project-detail-dialog");
    await expect(detailDialog).toBeVisible();
    await expect(detailDialog.getByRole("heading", { name: "WikiEdge" })).toBeVisible();
    await maybeShot(page, "03-project-dossier");

    // Dismiss with Escape
    await page.keyboard.press("Escape");
    await expect(detailDialog).not.toBeVisible();

    // Navigate via keyboard E (RB) to Lab, Social, and Settings
    await page.keyboard.press("e");
    await expect(page.getByTestId("active-pivot")).toHaveAttribute("data-active-pivot", "lab");
    await maybeShot(page, "04-lab-devlog");

    await page.keyboard.press("e");
    await expect(page.getByTestId("active-pivot")).toHaveAttribute("data-active-pivot", "social");
    await expect(page.getByRole("heading", { name: "NotDomino" })).toBeVisible();
    await maybeShot(page, "05-social-gamercard");

    await page.keyboard.press("e");
    await expect(page.getByTestId("active-pivot")).toHaveAttribute("data-active-pivot", "settings");

    // Switch to Dark Charcoal theme and verify persistence across reload
    await page.getByTestId("settings-theme-carbon").click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "carbon");
    await maybeShot(page, "06-settings-dark");

    // Open Xbox Guide via top-right Gamercard trigger (defaults to center NotDomino blade)
    await page.getByTestId("guide-orb-button").click();
    const guide = page.getByTestId("guide-drawer");
    await expect(guide).toBeVisible();
    await expect(guide.getByTestId("guide-blade-links")).toBeVisible();
    await expect(guide.getByTestId("guide-blade-settings")).toBeVisible();
    // Ensure dashboard tabs list was removed from Guide
    await expect(guide.getByText("Dashboard Tabs")).toHaveCount(0);
    await maybeShot(page, "07-guide-dark");

    // Switch to Settings blade inside Guide, verify theme rows, then switch back
    await guide.getByTestId("guide-blade-settings").click();
    await expect(guide.getByTestId("guide-theme-silver")).toBeVisible();
    await maybeShot(page, "07b-guide-settings-blade");

    // Switch back to NotDomino blade and open inline Achievements sub-view
    await guide.getByTestId("guide-blade-profile").click();
    await guide.getByTestId("guide-open-achievements").click();
    await expect(guide.getByTestId("guide-achievements-view")).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(guide).not.toBeVisible();

    // Jump back to home in Dark Charcoal for screenshot
    await page.getByTestId("pivot-tab-home").click();
    await expect(page.getByTestId("active-pivot")).toHaveAttribute("data-active-pivot", "home");
    await maybeShot(page, "08-home-dark");

    // Also capture Guide in default Metro Silver on home for visual review
    await page.getByTestId("guide-orb-button").click();
    await guide.getByTestId("guide-blade-settings").click();
    await guide.getByTestId("guide-theme-silver").click();
    await guide.getByTestId("guide-blade-profile").click();
    await maybeShot(page, "08b-guide-silver");
    await guide.getByTestId("guide-blade-settings").click();
    await guide.getByTestId("guide-theme-carbon").click();
    await page.keyboard.press("Escape");

    // Reload and confirm Dark Charcoal persisted
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "carbon");

    expect(errors).toEqual([]);
  });

  test("mobile viewport has docked bottom tabs, hidden controller buttons, swipeable pivots, and zero overflow", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });

    await page.route("**/api/bmo-status", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          state: "online",
          botName: "BMO",
          lavalinkOnline: true,
          guildCount: 3,
          activeStreams: 1,
          uptime: "5h 40m",
          checkedAt: "2026-12-06T09:20:00.000Z",
        }),
      });
    });

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");

    // Controller prompt footer must be completely hidden on mobile
    await expect(page.getByTestId("metro-footer")).toBeHidden();

    // Bottom tab bar must be docked below the swipeable pager with all 5 tabs visible
    const tablist = page.getByTestId("pivot-tablist");
    const pager = page.getByTestId("active-pivot");
    await expect(tablist).toBeVisible();
    for (const id of ["home", "projects", "lab", "social", "settings"]) {
      await expect(page.getByTestId(`pivot-tab-${id}`)).toBeVisible();
    }
    const [tabBox, pagerBox] = await Promise.all([tablist.boundingBox(), pager.boundingBox()]);
    expect(tabBox).not.toBeNull();
    expect(pagerBox).not.toBeNull();
    expect(tabBox!.y).toBeGreaterThanOrEqual(pagerBox!.y + pagerBox!.height - 2);
    expect(tabBox!.y + tabBox!.height).toBeGreaterThanOrEqual(820);

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);
    await maybeShot(page, "09-mobile-home");

    // Swipe horizontally through projects -> lab -> social -> settings
    const swipeToSlide = async (index: number, expectedPivot: string) => {
      await pager.evaluate((el, idx) => {
        el.scrollTo({ left: idx * el.clientWidth, behavior: "auto" });
      }, index);
      await expect(pager).toHaveAttribute("data-active-pivot", expectedPivot);
      await expect(page.getByTestId(`pivot-tab-${expectedPivot}`)).toHaveAttribute("aria-selected", "true");
    };

    await swipeToSlide(1, "projects");
    await maybeShot(page, "10-mobile-projects");

    await swipeToSlide(2, "lab");
    await maybeShot(page, "11-mobile-lab");

    await swipeToSlide(3, "social");
    await maybeShot(page, "12-mobile-social");

    await swipeToSlide(4, "settings");
    await maybeShot(page, "13-mobile-settings");

    // Tapping a bottom tab jumps back to projects and opens a project dossier cleanly
    await page.getByTestId("pivot-tab-projects").click();
    await expect(pager).toHaveAttribute("data-active-pivot", "projects");
    await page.getByTestId("project-tile-wikiedge").click();
    const detailDialog = page.getByTestId("project-detail-dialog");
    await expect(detailDialog).toBeVisible();
    await maybeShot(page, "14-mobile-dialog");
    await page.keyboard.press("Escape");
    await expect(detailDialog).not.toBeVisible();

    // Open Xbox Guide on mobile and verify zero horizontal overflow and no controller face-button bar
    await page.getByTestId("guide-orb-button").click();
    const guide = page.getByTestId("guide-drawer");
    await expect(guide).toBeVisible();
    await expect(guide.locator(".guide360-footer")).toBeHidden();
    const overflowGuide = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflowGuide).toBeLessThanOrEqual(1);
    await maybeShot(page, "15-mobile-guide");
    await page.keyboard.press("Escape");

    // Narrow Android phone check (360x800)
    await page.setViewportSize({ width: 360, height: 800 });
    await page.getByTestId("pivot-tab-home").click();
    await expect(pager).toHaveAttribute("data-active-pivot", "home");
    const overflow360 = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow360).toBeLessThanOrEqual(1);
    await maybeShot(page, "16-mobile-360-home");

    expect(errors).toEqual([]);
  });
});
