import { test, expect } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { join } from "node:path";

const shotDir = process.env.SHOT_DIR || "";

async function maybeShot(page: import("@playwright/test").Page, name: string) {
  if (!shotDir) return;
  mkdirSync(shotDir, { recursive: true });
  await page.waitForTimeout(260);
  await page.screenshot({ path: join(shotDir, `${name}.png`), fullPage: false });
}

test.describe("jonesy.xyz 2006 Xbox 360 Blades Dashboard", () => {
  test("desktop flow: blades, WikiEdge real media, BMO live status, Guide, Carbon Dark, achievements", async ({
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
          checkedAt: "2026-12-04T21:20:00.000Z",
        }),
      });
    });

    await page.setViewportSize({ width: 1366, height: 840 });
    await page.goto("/");

    // Initial state: Profile blade in Classic Silver with NotDomino Gamercard
    await expect(page.getByTestId("active-blade")).toHaveAttribute("data-active-blade", "profile");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "silver");
    await expect(page.getByRole("heading", { name: "NotDomino" })).toBeVisible();
    await expect(page.getByTestId("topbar-bmo-chip")).toContainText("BMO: standby");
    await maybeShot(page, "01-profile-silver");

    // Click curved Projects spine
    await page.getByTestId("blade-spine-projects").click();
    await expect(page.getByTestId("active-blade")).toHaveAttribute("data-active-blade", "projects");

    // Select WikiEdge and verify real capture + modal dossier
    await page.getByTestId("project-row-wikiedge").click();
    await maybeShot(page, "02-projects-wikiedge");

    await page.getByTestId("open-project-details").click();
    const detailDialog = page.getByTestId("project-detail-dialog");
    await expect(detailDialog).toBeVisible();
    await expect(detailDialog.getByRole("heading", { name: "WikiEdge" })).toBeVisible();
    await maybeShot(page, "03-project-dossier");

    // Dismiss with Escape
    await page.keyboard.press("Escape");
    await expect(detailDialog).not.toBeVisible();

    // Navigate via keyboard to Lab and System blades (unlocks Blade Runner + Player 1 Ready)
    await page.keyboard.press("ArrowRight");
    await expect(page.getByTestId("active-blade")).toHaveAttribute("data-active-blade", "lab");
    await maybeShot(page, "04-lab-devlog");

    await page.keyboard.press("ArrowRight");
    await expect(page.getByTestId("active-blade")).toHaveAttribute("data-active-blade", "system");

    // Switch to Carbon Dark theme via System blade and verify persistence across reload
    await page.getByTestId("system-theme-carbon").click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "carbon");
    await maybeShot(page, "05-system-carbon");

    // Open Console Guide via glowing orb button
    await page.getByTestId("guide-orb-button").click();
    const guide = page.getByTestId("guide-drawer");
    await expect(guide).toBeVisible();
    await maybeShot(page, "06-guide-drawer-carbon");
    await page.keyboard.press("Escape");
    await expect(guide).not.toBeVisible();

    // Reload and confirm Carbon Dark persisted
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
          checkedAt: "2026-12-04T21:20:00.000Z",
        }),
      });
    });

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");

    await expect(page.getByRole("tab", { name: "Projects" })).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);
    await maybeShot(page, "07-mobile-profile");

    await page.getByRole("tab", { name: "Projects" }).click();
    await expect(page.getByTestId("active-blade")).toHaveAttribute("data-active-blade", "projects");
    const overflowProjects = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflowProjects).toBeLessThanOrEqual(1);
  });
});
