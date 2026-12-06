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

    // Open Xbox Guide via top-right Gamercard trigger
    await page.getByTestId("guide-orb-button").click();
    const guide = page.getByTestId("guide-drawer");
    await expect(guide).toBeVisible();
    await maybeShot(page, "07-guide-dark");
    await page.keyboard.press("Escape");
    await expect(guide).not.toBeVisible();

    // Jump back to home in Dark Charcoal for screenshot
    await page.getByTestId("pivot-tab-home").click();
    await expect(page.getByTestId("active-pivot")).toHaveAttribute("data-active-pivot", "home");
    await maybeShot(page, "08-home-dark");

    // Reload and confirm Dark Charcoal persisted
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "carbon");

    expect(errors).toEqual([]);
  });

  test("mobile viewport renders cleanly with zero horizontal overflow", async ({ page }) => {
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

    await expect(page.getByTestId("pivot-tab-projects")).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);
    await maybeShot(page, "09-mobile-home");

    await page.getByTestId("pivot-tab-projects").click();
    await expect(page.getByTestId("active-pivot")).toHaveAttribute("data-active-pivot", "projects");
    const overflowProjects = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflowProjects).toBeLessThanOrEqual(1);
  });
});
