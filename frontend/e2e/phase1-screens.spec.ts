import fs from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";

const SHOT_DIR = process.env.SCREENSHOT_DIR
  ? path.resolve(process.env.SCREENSHOT_DIR)
  : path.resolve("test-results/screenshots");

test.beforeAll(() => {
  fs.mkdirSync(SHOT_DIR, { recursive: true });
});

async function assertNoHorizontalOverflow(page: import("@playwright/test").Page, route: string) {
  const { scrollWidth, innerWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  expect(
    scrollWidth,
    `Horizontal overflow on ${route}: scrollWidth=${scrollWidth} > innerWidth=${innerWidth}`,
  ).toBeLessThanOrEqual(innerWidth);
}

test("Phase 1 responsive walkthrough at 1280px", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  page.on("pageerror", (err) => errors.push(String(err)));

  await page.setViewportSize({ width: 1280, height: 800 });

  await page.goto("/");
  await expect(page.getByRole("heading", { name: /Campus laundry tracking/i })).toBeVisible();
  await assertNoHorizontalOverflow(page, "/");
  await page.screenshot({ path: path.join(SHOT_DIR, "1280-landing.png"), fullPage: true });

  await page.getByRole("link", { name: /Student/i }).first().click();
  await expect(page.getByRole("heading", { name: "Active order" })).toBeVisible();
  await assertNoHorizontalOverflow(page, "/student");
  await page.screenshot({ path: path.join(SHOT_DIR, "1280-student-home.png"), fullPage: true });

  await page.getByRole("link", { name: "Book", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Book laundry" })).toBeVisible();
  const bookBtn = page.getByRole("button", { name: "Book time slot" });
  await expect(bookBtn).toBeDisabled();
  await page.getByRole("checkbox").check();
  await expect(bookBtn).toBeEnabled();
  await assertNoHorizontalOverflow(page, "/student/book");

  await page.getByRole("link", { name: "Operator", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Today" })).toBeVisible();
  await page.getByRole("link", { name: "Intake", exact: true }).click();
  await expect(page.getByRole("heading", { name: "New intake" })).toBeVisible();
  const addShirt = page.getByRole("button", { name: "Add one Shirt" });
  const addTrouser = page.getByRole("button", { name: "Add one Trouser" });
  await addShirt.click();
  await addShirt.click();
  await addShirt.click();
  await addTrouser.click();
  await addTrouser.click();
  await expect(page.getByText("5 items", { exact: true })).toBeVisible();
  await assertNoHorizontalOverflow(page, "/operator/intake");
  await page.screenshot({ path: path.join(SHOT_DIR, "1280-operator-intake.png"), fullPage: true });

  await page.getByRole("button", { name: "Offline", exact: true }).click();
  await expect(page.getByText("Not yet synced", { exact: true })).toBeVisible();
  await page.screenshot({
    path: path.join(SHOT_DIR, "1280-operator-intake-offline.png"),
    fullPage: true,
  });

  await page.getByRole("button", { name: "Layout", exact: true }).click();
  await page.getByRole("link", { name: "Admin", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Overview" })).toBeVisible();
  await assertNoHorizontalOverflow(page, "/admin");
  await page.screenshot({ path: path.join(SHOT_DIR, "1280-admin-overview.png"), fullPage: true });

  expect(errors, `Console/page errors: ${errors.join(" | ")}`).toEqual([]);
});

test("Phase 1 responsive walkthrough at 360px", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  page.on("pageerror", (err) => errors.push(String(err)));

  await page.setViewportSize({ width: 360, height: 780 });

  await page.goto("/student");
  await expect(page.getByRole("heading", { name: "Active order" })).toBeVisible();
  await assertNoHorizontalOverflow(page, "/student");
  await page.screenshot({ path: path.join(SHOT_DIR, "360-student-home.png"), fullPage: true });

  await page.goto("/student/orders/preview");
  await expect(page.getByText("One-time release code (student only)")).toBeVisible();
  await assertNoHorizontalOverflow(page, "/student/orders/preview");
  await page.screenshot({ path: path.join(SHOT_DIR, "360-student-order-detail.png"), fullPage: true });

  await page.goto("/operator/intake");
  await expect(page.getByRole("heading", { name: "New intake" })).toBeVisible();
  await assertNoHorizontalOverflow(page, "/operator/intake");
  await page.screenshot({ path: path.join(SHOT_DIR, "360-operator-intake.png"), fullPage: true });

  await page.goto("/admin");
  await expect(page.getByRole("heading", { name: "Overview" })).toBeVisible();
  await assertNoHorizontalOverflow(page, "/admin");
  await page.screenshot({ path: path.join(SHOT_DIR, "360-admin-overview.png"), fullPage: true });

  await page.goto("/student");
  await page.getByRole("button", { name: "Empty", exact: true }).click();
  await expect(page.getByText("No active laundry order")).toBeVisible();
  await page.screenshot({ path: path.join(SHOT_DIR, "360-student-empty.png"), fullPage: true });

  expect(errors, `Console/page errors: ${errors.join(" | ")}`).toEqual([]);
});
