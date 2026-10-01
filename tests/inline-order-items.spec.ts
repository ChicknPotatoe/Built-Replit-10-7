import { test, expect } from "@playwright/test";

test.use({
  baseURL: `https://${process.env.REPLIT_DEV_DOMAIN}`,
  launchOptions: { executablePath: "/repl/tools/bin/chromium", args: ["--no-sandbox"] },
  serviceWorkers: "block",
});

test.beforeEach(async ({ context }) => {
  await context.addInitScript(() => sessionStorage.setItem("siteAuthenticated", "true"));
});

test("items expand inline and track their own photos, dimensions and materials on desktop and mobile", async ({ page }) => {
  for (const viewport of [{ width: 1280, height: 900 }, { width: 390, height: 844 }]) {
    await page.setViewportSize(viewport);
    await page.goto("/create-order?type=dining_table");
    await expect(page.getByLabel("Delivery ZIP code")).toBeVisible();
    await expect(page.getByLabel("Project Title")).toBeVisible();
    await expect(page.getByLabel("Project Description")).toBeVisible();
    await expect(page.getByText(/Step \d+ of \d+/)).toHaveCount(0);
    await expect(page.getByRole("button", { name: /^Continue/ })).toHaveCount(0);
    const rows = page.getByTestId("order-item-row");
    await expect(rows).toHaveCount(1);
    const first = rows.first();
    const firstId = await first.getAttribute("data-item-id");
    const firstProgress = first.getByTestId("item-completion");
    await expect(firstProgress).toContainText(/1\s*(?:\/|of)\s*4|25%/);
    await first.locator('input[type="file"]').setInputFiles("client/public/pwa-icons/icon-192x192.png");
    await expect(firstProgress).toContainText(/2\s*(?:\/|of)\s*4|50%/);
    await first.getByLabel("Width", { exact: true }).fill("72");
    await first.getByLabel("Height", { exact: true }).fill("30");
    await first.getByLabel("Depth", { exact: true }).fill("-36");
    await expect(firstProgress).toContainText(/2\s*(?:\/|of)\s*4|50%/);
    await first.getByLabel("Depth", { exact: true }).fill("36");
    await expect(firstProgress).toContainText(/3\s*(?:\/|of)\s*4|75%/);
    await first.getByRole("button", { name: /^Walnut/ }).click();
    await expect(firstProgress).toContainText(/4\s*(?:\/|of)\s*4|100%/);
    await page.getByRole("button", { name: "Add another piece", exact: true }).click();
    await expect(rows).toHaveCount(2);
    const secondId = await rows.nth(1).getAttribute("data-item-id");
    const second = page.locator(`[data-item-id="${secondId}"]`);
    await expect(second.getByRole("button", { name: /^Edit / })).toHaveAttribute("aria-expanded", "true");
    await second.getByRole("button", { name: /^Bench/ }).click();
    await second.locator('input[type="file"]').setInputFiles("client/public/pwa-icons/icon-96x96.png");
    await second.getByLabel("Width", { exact: true }).fill("48");
    await expect(second.getByTestId("item-completion")).toContainText(/2\s*(?:\/|of)\s*4|50%/);
    const retainedFirst = page.locator(`[data-item-id="${firstId}"]`);
    await retainedFirst.getByRole("button", { name: /^Edit / }).click();
    await expect(retainedFirst.getByLabel("Width", { exact: true })).toHaveValue("72");
    await expect(retainedFirst.getByRole("button", { name: /^Remove .+ reference photo \d+$/ })).toHaveCount(1);
    await expect(retainedFirst.getByTestId("item-completion")).toContainText(/4\s*(?:\/|of)\s*4|100%/);
    await retainedFirst.getByRole("button", { name: /^Remove .+ reference photo \d+$/ }).click();
    await expect(retainedFirst.getByTestId("item-completion")).toContainText(/3\s*(?:\/|of)\s*4|75%/);
    await retainedFirst.getByRole("button", { name: "Remove Dining Table", exact: true }).click();
    await expect(rows).toHaveCount(1);
    const remaining = rows.first();
    await expect(remaining).toHaveAttribute("data-item-id", secondId!);
    await expect(remaining.getByLabel("Width", { exact: true })).toHaveValue("48");
    await expect(remaining.getByRole("button", { name: /^Remove .+ reference photo \d+$/ })).toHaveCount(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
    await page.screenshot({ path: `tests/screenshots/inline-items-${viewport.width}.png`, fullPage: true });
  }
});

test("final validation expands an untyped item and shows project-field errors on this page", async ({ page }) => {
  await page.goto("/create-order");
  await page.getByRole("button", { name: "Sign in to submit", exact: true }).click();
  await expect(page.getByText("Enter a valid ZIP code", { exact: true })).toBeVisible();
  await expect(page.getByText("Title is required", { exact: true })).toBeVisible();
  await expect(page.getByText("Describe your project in at least 10 characters", { exact: true })).toBeVisible();
  await page.getByLabel("Delivery ZIP code").fill("90210");
  await page.getByLabel("Project Title").fill("An inline request");
  await page.getByLabel("Project Description").fill("A table and bench made from walnut.");
  await page.getByRole("button", { name: "Add another piece", exact: true }).click();
  const rows = page.getByTestId("order-item-row");
  await rows.nth(1).getByRole("button", { name: /^Bench/ }).click();
  await page.getByRole("button", { name: "Sign in to submit", exact: true }).click();
  await expect(rows.first().getByRole("button", { name: /^Edit / })).toHaveAttribute("aria-expanded", "true");
  await expect(rows.first().getByRole("button", { name: /^Dining Table/ })).toBeVisible();
});

test("legacy drafts retain multi-item photos and progress after a failed submission, then submit the same item associations", async ({ page }) => {
  const orderId = "00000000-0000-4000-8000-000000000018";
  await page.addInitScript(() => {
    if (!sessionStorage.getItem("orderDraft")) sessionStorage.setItem("orderDraft", JSON.stringify({
      step: 2,
      form: { zipCode: "90210", title: "Two inline pieces", description: "A matching dining table and bench in walnut.", finish: "", budget: "", options: [] },
      items: [
        { id: "table-item", category: "dining_table", name: "Dining Table", quantity: 1, widthIn: "72", heightIn: "30", depthIn: "36", woodSpecies: "Walnut" },
        { id: "bench-item", category: "bench", name: "Bench", quantity: 2, widthIn: "48", heightIn: "18", depthIn: "16", woodSpecies: "Maple" },
      ],
    }));
  });
  await page.route("**/api/auth/user", route => route.fulfill({
    json: { id: "inline-test-buyer", email: "test@example.invalid", firstName: "Test", userType: "buyer" },
  }));
  let submissions = 0;
  let body = "";
  await page.route("**/api/orders", async route => {
    if (route.request().method() !== "POST") return route.fulfill({ json: [] });
    body = route.request().postDataBuffer()?.toString() || "";
    submissions++;
    await route.fulfill(submissions === 1
      ? { status: 500, json: { message: "Test-only submission failure" } }
      : { json: { id: orderId, status: "submitted" } });
  });
  await page.route(`**/api/orders/${orderId}`, route => route.fulfill({
    json: { id: orderId, title: "Two inline pieces", status: "submitted", buyerId: "inline-test-buyer", createdAt: new Date().toISOString(), imageUrls: [] },
  }));
  await page.goto("/create-order?resume=1");
  const table = page.locator('[data-item-id="table-item"]');
  const bench = page.locator('[data-item-id="bench-item"]');
  await expect(page.getByLabel("Project Title")).toHaveValue("Two inline pieces");
  await table.locator('input[type="file"]').setInputFiles("client/public/pwa-icons/icon-192x192.png");
  await bench.getByRole("button", { name: /^Edit / }).click();
  await bench.locator('input[type="file"]').setInputFiles("client/public/pwa-icons/icon-96x96.png");
  await page.getByRole("button", { name: "Submit Request", exact: true }).click();
  await expect.poll(() => submissions).toBe(1);
  await expect(page.getByText("Failed to create order. Please try again.", { exact: true })).toBeVisible();
  expect(await page.evaluate(() => Boolean(sessionStorage.getItem("orderDraft")))).toBe(true);
  await page.reload();
  await expect(page.getByLabel("Project Title")).toHaveValue("Two inline pieces");
  await expect(bench.getByRole("button", { name: /^Remove .+ reference photo \d+$/ })).toHaveCount(1);
  await expect(bench.getByTestId("item-completion")).toContainText(/4\s*(?:\/|of)\s*4|100%/);
  await table.getByRole("button", { name: /^Edit / }).click();
  await expect(table.getByRole("button", { name: /^Remove .+ reference photo \d+$/ })).toHaveCount(1);
  await expect(table.getByLabel("Width", { exact: true })).toHaveValue("72");
  await expect(table.getByTestId("item-completion")).toContainText(/4\s*(?:\/|of)\s*4|100%/);
  await page.getByRole("button", { name: "Submit Request", exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`/orders/${orderId}$`));
  const readField = (name: string) => body.match(new RegExp(`name="${name}"\\r\\n\\r\\n([^\\r\\n]+)`))?.[1];
  const parameters = JSON.parse(readField("parameters")!);
  expect(parameters.items.map((item: any) => item.id)).toEqual(["table-item", "bench-item"]);
  expect(parameters.items[1].quantity).toBe(2);
  expect(parameters.items[0].dimensions.widthIn).toBe(72);
  expect(parameters.items[1].woodSpecies).toBe("Maple");
  expect(JSON.parse(readField("imageItemIds")!)).toEqual(["table-item", "bench-item"]);
  expect((body.match(/name="images"; filename=/g) || []).length).toBe(2);
  expect(await page.evaluate(() => sessionStorage.getItem("orderDraft"))).toBeNull();
});