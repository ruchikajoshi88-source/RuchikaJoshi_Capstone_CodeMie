// @ts-check
const { test, expect } = require("@playwright/test");
const fs = require("fs");

const HELPER = "Demo file generated in-browser";
const ERROR = "Unable to generate brochure (demo)";

const validBooking = (name) => ({
  fullName: name,
  email: "qa@example.com",
  phone: null,
  tourId: "t1",
  tourName: "QA Tour",
  people: 2,
  travelDate: "2026-12-01",
  notes: null
});

test.describe("API: bookings", () => {
  test("POST returns 201 and GET returns 200 ordered by created_at DESC, id DESC", async ({ request }) => {
    const names = ["QA One", "QA Two", "QA Three"];
    const ids = [];
    for (const n of names) {
      const res = await request.post("/api/bookings", { data: validBooking(n) });
      expect(res.status()).toBe(201);
      const { booking } = await res.json();
      expect(booking.id).toBeTruthy();
      expect(booking.created_at).toBeTruthy();
      ids.push(booking.id);
    }

    const res = await request.get("/api/bookings");
    expect(res.status()).toBe(200);
    const { bookings } = await res.json();

    // Whole list must be sorted by (created_at DESC, id DESC).
    const sorted = [...bookings].sort((a, b) =>
      a.created_at === b.created_at ? (a.id < b.id ? 1 : -1) : a.created_at < b.created_at ? 1 : -1
    );
    expect(bookings.map((b) => b.id)).toEqual(sorted.map((b) => b.id));
    for (const id of ids) expect(bookings.some((b) => b.id === id)).toBe(true);
  });

  test("POST with invalid payload returns 400", async ({ request }) => {
    const res = await request.post("/api/bookings", { data: { ...validBooking("X Y"), email: "bad" } });
    expect(res.status()).toBe(400);
  });
});

test.describe("UI: booking persistence", () => {
  test("a booking created in the UI survives a page reload", async ({ page }) => {
    await page.goto("/");
    await page.getByTestId("input-full-name").fill("Persist Pat");
    await page.getByTestId("input-email").fill("pat@example.com");
    await page.getByTestId("book-tour-submit").click();
    await expect(page.getByTestId("booking-success")).toBeVisible();
    await expect(page.getByTestId("booking-row").filter({ hasText: "Persist Pat" })).toHaveCount(1);

    await page.reload();
    await expect(page.getByTestId("booking-row").filter({ hasText: "Persist Pat" })).toHaveCount(1);
  });
});

test.describe("UI: DownloadBrochureCard", () => {
  test("downloads tour-brochure.pdf, shows helper text, no error", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByTestId("download-brochure-helper-text")).toHaveText(HELPER);
    await expect(page.getByTestId("download-brochure-error")).toHaveCount(0);

    const [download] = await Promise.all([
      page.waitForEvent("download"),
      page.getByTestId("download-brochure-button").click()
    ]);
    expect(download.suggestedFilename()).toBe("tour-brochure.pdf");
    const file = await download.path();
    const head = fs.readFileSync(file).subarray(0, 5).toString("latin1");
    expect(head).toBe("%PDF-");
    await expect(page.getByTestId("download-brochure-helper-text")).toHaveText(HELPER);
  });

  test("?simulate_error=true shows inline error, hides helper, recovers on next valid download", async ({ page }) => {
    await page.goto("/?simulate_error=true");
    let downloaded = false;
    page.on("download", () => {
      downloaded = true;
    });

    await page.getByTestId("download-brochure-button").click();
    await expect(page.getByTestId("download-brochure-error")).toHaveText(ERROR);
    await expect(page.getByTestId("download-brochure-helper-text")).toHaveCount(0);
    expect(downloaded).toBe(false);

    // Recovery: drop the flag client-side (no reload, so component error state persists) and retry.
    await page.evaluate(() => window.history.replaceState({}, "", "/"));
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      page.getByTestId("download-brochure-button").click()
    ]);
    expect(download.suggestedFilename()).toBe("tour-brochure.pdf");
    await expect(page.getByTestId("download-brochure-error")).toHaveCount(0);
    await expect(page.getByTestId("download-brochure-helper-text")).toHaveText(HELPER);
  });
});

test.describe("UI: layout and test ids", () => {
  test("desktop: brochure card is in right column, between Tour Summary and Support, right of the form", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/");

    const right = page.getByTestId("right-column");
    await expect(right.getByTestId("download-brochure-card")).toBeVisible();
    await expect(page.getByTestId("left-column").getByTestId("download-brochure-card")).toHaveCount(0);

    const ids = await right.locator(":scope > [data-testid]").evaluateAll((els) => els.map((e) => e.getAttribute("data-testid")));
    expect(ids).toEqual(["tour-summary-card", "download-brochure-card", "support-card"]);

    const form = await page.getByTestId("booking-form").boundingBox();
    const brochure = await page.getByTestId("download-brochure-card").boundingBox();
    const summary = await page.getByTestId("tour-summary-card").boundingBox();
    const support = await page.getByTestId("support-card").boundingBox();
    expect(brochure.x).toBeGreaterThan(form.x + form.width - 1);
    expect(summary.y + summary.height).toBeLessThanOrEqual(brochure.y + 1);
    expect(brochure.y + brochure.height).toBeLessThanOrEqual(support.y + 1);
  });

  test("mobile: columns stack vertically and brochure card keeps its order and stays on-screen", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");

    const left = await page.getByTestId("left-column").boundingBox();
    const right = await page.getByTestId("right-column").boundingBox();
    expect(right.y).toBeGreaterThanOrEqual(left.y + left.height - 1);
    expect(Math.abs(right.x - left.x)).toBeLessThan(2);

    const summary = await page.getByTestId("tour-summary-card").boundingBox();
    const brochure = await page.getByTestId("download-brochure-card").boundingBox();
    const support = await page.getByTestId("support-card").boundingBox();
    expect(summary.y).toBeLessThan(brochure.y);
    expect(brochure.y).toBeLessThan(support.y);
    expect(brochure.x + brochure.width).toBeLessThanOrEqual(390 + 1);

    const scrollW = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(scrollW).toBeLessThanOrEqual(390);
  });

  test("all data-testid values are canonical kebab-case", async ({ page }) => {
    await page.goto("/?simulate_error=true");
    await page.getByTestId("download-brochure-button").click(); // render error state too
    const bad = await page.evaluate(() =>
      Array.from(document.querySelectorAll("[data-testid]"))
        .map((e) => e.getAttribute("data-testid"))
        .filter((v) => !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(v))
    );
    expect(bad).toEqual([]);
  });
});
