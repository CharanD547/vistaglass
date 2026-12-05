import { expect, test } from "@playwright/test";

test.describe("Vistaglass arrival experience", () => {
  test("opens with the estate hero and reaches the proposal studio", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "A lakeside estate",
    );
    await expect(page.locator(".hero__media img")).toHaveAttribute(
      "src",
      "/estate/estate-hero.webp",
    );
    await expect(page.getByText("Conceptual architectural visualization · fictional estate").first()).toBeVisible();

    await page.getByRole("link", { name: /begin your proposal/i }).click();
    await expect(page).toHaveURL(/\/proposal$/);
    await expect(page.getByRole("heading", { name: /a considered estimate/i })).toBeVisible();
    await expect(page.getByTestId("proposal-total")).toContainText("$34,365.20");
    await expect(page.getByTestId("proposal-total")).toContainText("$34,532.64");
  });

  test("recalculates live and pivots from Saturday to Friday", async ({ page }) => {
    await page.goto("/proposal");
    await expect(page.getByTestId("proposal-total")).toContainText("$34,365.20");

    const guests = page.getByTestId("guest-count");
    await guests.fill("225");
    await expect(page.getByTestId("proposal-total")).toContainText("$43,033.50", {
      timeout: 10_000,
    });
    await expect(page.getByTestId("proposal-total")).toContainText("$43,302.60");

    await guests.fill("140");
    await expect(page.getByTestId("proposal-total")).toContainText("$34,365.20");
    await page.getByRole("button", { name: /use friday/i }).click();
    await expect(page.getByTestId("proposal-total")).toContainText("$33,277.20", {
      timeout: 10_000,
    });
    await expect(page.getByTestId("proposal-total")).toContainText("$33,444.64");
  });

  test("keeps the pricing boundary on the server", async ({ request }) => {
    const health = await request.get("/api/health");
    expect(health.ok()).toBeTruthy();
    expect(await health.json()).toMatchObject({
      status: "ok",
      pricingVersion: "vistaglass-prd-2026-12-04",
    });

    const catalogue = await request.get("/api/catalog");
    expect(catalogue.ok()).toBeTruthy();
    const body = (await catalogue.json()) as { packages: unknown[]; maxEventCapacity: number };
    expect(body.packages).toHaveLength(6);
    expect(body.maxEventCapacity).toBe(225);
  });

  test("turns the estate rotunda in three dimensions", async ({ page }) => {
    await page.goto("/estate");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Twenty acres");

    const stage = page.locator(".rotor-stage");
    await stage.scrollIntoViewIfNeeded();
    await expect(page.locator(".rotor-panel--active")).toHaveAttribute("aria-label", /00/);

    await page.getByRole("button", { name: /next space/i }).click();
    await expect(page.locator(".rotor-caption h3")).toHaveText("The Glass Pavilion");
    await expect(page.locator(".rotor-panel--active")).toHaveAttribute("aria-label", /01/);

    await page.getByRole("button", { name: /previous space/i }).click();
    await expect(page.locator(".rotor-caption h3")).toHaveText("The arrival");
  });

  test("compares packages and prepares a tour brief", async ({ page }) => {
    await page.goto("/packages");
    await expect(page.locator(".pk-band[aria-labelledby]")).toHaveCount(6);
    await page.getByRole("checkbox", { name: /add to compare/i }).first().click();
    await expect(page.locator(".compare-table")).toBeVisible();

    await page.goto("/tour");
    await page.locator('input[autocomplete="name"]').fill("Alex and Jordan");
    await page.locator('input[autocomplete="email"]').fill("alex@example.com");
    await page.getByRole("button", { name: /prepare my visit/i }).click();
    await expect(page.getByRole("heading", { name: /ready for the visit/i })).toBeVisible();
    await expect(page.locator(".tour-brief__summary")).toContainText("In-person tour");
    await expect(page.locator(".tour-brief__note strong")).toHaveText("Not a booking.");
  });

  test("keeps the mobile proposal free of horizontal overflow", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/proposal");
    await expect(page.getByTestId("proposal-total")).toContainText("$34,365.20");

    const overflow = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.innerWidth + 1);

    const summary = page.locator(".mobile-summary");
    await expect(summary).toBeVisible();
    await expect(summary).toContainText("View proposal");
  });

  test("keeps every route free of horizontal overflow on mobile", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    for (const route of ["/", "/estate", "/packages", "/proposal", "/tour"]) {
      await page.goto(route);
      const overflow = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
      }));
      expect(overflow.scrollWidth, `horizontal overflow on ${route}`).toBeLessThanOrEqual(
        overflow.innerWidth + 1,
      );
    }
  });
});
