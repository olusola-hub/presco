import fs from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";

const SHOT_DIR = process.env.ALL_SCREENS_DIR
  ? path.resolve(process.env.ALL_SCREENS_DIR)
  : path.resolve("test-results/all-23-360");

const SCREENS: { num: string; route: string; name: string; file: string }[] = [
  { num: "01", route: "/login", name: "Sign In", file: "01-login.png" },
  { num: "02", route: "/signup", name: "Student Sign Up", file: "02-signup.png" },
  { num: "03", route: "/invite", name: "Accept Invite", file: "03-invite.png" },
  { num: "04", route: "/reset-password", name: "Reset Password", file: "04-reset-password.png" },
  { num: "05", route: "/terms", name: "Privacy Notice & Liability Terms", file: "05-terms.png" },
  { num: "06", route: "/student", name: "Student Home", file: "06-student-home.png" },
  { num: "07", route: "/student/book", name: "Student Book", file: "07-student-book.png" },
  { num: "08", route: "/student/orders/preview", name: "Student Order Detail", file: "08-student-order-detail.png" },
  { num: "09", route: "/student/history", name: "Student History", file: "09-student-history.png" },
  { num: "10", route: "/student/orders/preview/report", name: "Student Report a Problem", file: "10-student-report-problem.png" },
  { num: "11", route: "/student/profile", name: "Student Profile", file: "11-student-profile.png" },
  { num: "12", route: "/operator", name: "Operator Today", file: "12-operator-today.png" },
  { num: "13", route: "/operator/intake", name: "Operator New Intake", file: "13-operator-intake.png" },
  { num: "14", route: "/operator/orders/preview", name: "Operator Order Detail", file: "14-operator-order-detail.png" },
  { num: "15", route: "/operator/schedule", name: "Operator Schedule", file: "15-operator-schedule.png" },
  { num: "16", route: "/operator/earnings", name: "Operator Earnings & Balances", file: "16-operator-earnings.png" },
  { num: "17", route: "/operator/profile", name: "Operator Business Profile & Prices", file: "17-operator-profile.png" },
  { num: "18", route: "/admin", name: "Admin Overview", file: "18-admin-overview.png" },
  { num: "19", route: "/admin/operators", name: "Admin Operators", file: "19-admin-operators.png" },
  { num: "20", route: "/admin/users", name: "Admin Users", file: "20-admin-users.png" },
  { num: "21", route: "/admin/disputes", name: "Admin Disputes", file: "21-admin-disputes.png" },
  { num: "22", route: "/admin/settings", name: "Admin Settings", file: "22-admin-settings.png" },
  { num: "23", route: "/admin/audit", name: "Admin Audit Log", file: "23-admin-audit-log.png" },
];

test.beforeAll(() => {
  fs.mkdirSync(SHOT_DIR, { recursive: true });
});

test("Capture all 23 screens at 360px with zero console errors and overflow", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  page.on("pageerror", (err) => errors.push(String(err)));

  await page.setViewportSize({ width: 360, height: 780 });

  for (const s of SCREENS) {
    await page.goto(s.route, { waitUntil: "networkidle" });
    await page.waitForTimeout(80);
    const { scrollWidth, innerWidth } = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    expect(
      scrollWidth,
      `Horizontal overflow on ${s.num} ${s.route}: ${scrollWidth} > ${innerWidth}`,
    ).toBeLessThanOrEqual(innerWidth);
    await page.screenshot({ path: path.join(SHOT_DIR, s.file), fullPage: true });
  }

  expect(errors, `Console/page errors: ${errors.join(" | ")}`).toEqual([]);
});
