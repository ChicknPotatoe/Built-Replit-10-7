import { test, expect } from "@playwright/test";
import { createHash } from "node:crypto";

const base = `https://${process.env.REPLIT_DEV_DOMAIN}`;
test.use({
  baseURL: base,
  launchOptions: { executablePath: "/repl/tools/bin/chromium", args: ["--no-sandbox"] },
  serviceWorkers: "block",
});

test.beforeEach(async ({ context }) => {
  // Bypass only the preview access gate; remain an unauthenticated customer.
  await context.addInitScript(() => sessionStorage.setItem("siteAuthenticated", "true"));
});

test("homepage photo cards use six distinct, working images", async ({ page, request }) => {
  await page.goto("/");
  const photos = page.locator('img[src^="/images/home/"]');
  await expect(photos).toHaveCount(6);
  const sources = await photos.evaluateAll(images => images.map(image => image.getAttribute("src")!));
  expect(new Set(sources).size).toBe(6);
  const hashes = await Promise.all(sources.map(async source => {
    const response = await request.get(source);
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toMatch(/^image\//);
    return createHash("sha256").update(await response.body()).digest("hex");
  }));
  expect(new Set(hashes).size).toBe(6);
  await photos.last().scrollIntoViewIfNeeded();
  await expect.poll(() => photos.evaluateAll(images =>
    images.every(image => (image as HTMLImageElement).complete && (image as HTMLImageElement).naturalWidth > 0)
  )).toBe(true);
  await page.screenshot({ path: "tests/screenshots/home-distinct-card-photos.png", fullPage: true });
});

test("updated public pages, images, favicon and FAQ work on desktop and mobile", async ({ page, request }) => {
  for (const viewport of [{ width: 1280, height: 900 }, { width: 390, height: 844 }]) {
    await page.setViewportSize(viewport);
    for (const path of ["/", "/about", "/faqs", "/create-order", "/browse"]) {
      await page.goto(path);
      await expect(page.locator("h1").first()).toBeVisible();
      await expect(page.locator('link[rel="icon"]')).toHaveAttribute("href", "/favicon.svg");
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
      if (path === "/about") {
        await expect(page.locator("main img").first()).toBeVisible();
        await expect.poll(() => page.locator("main img").evaluateAll(
          images => images.every(image => (image as HTMLImageElement).complete && (image as HTMLImageElement).naturalWidth > 0)
        )).toBe(true);
      }
      if (path === "/faqs") {
        const question = page.getByRole("button", { name: "Do I need an account to browse?" });
        await question.click();
        await expect(question).toHaveAttribute("aria-expanded", "true");
        await expect(page.getByRole("region", { name: "Do I need an account to browse?" })).toBeVisible();
        await question.click();
        await expect(question).toHaveAttribute("aria-expanded", "false");
      }
      if (path !== "/browse") {
        await page.screenshot({ path: `tests/screenshots/oct-${viewport.width}-${path === "/" ? "home" : path.slice(1)}.png`, fullPage: true });
      }
    }
  }
  for (const path of ["/favicon.svg", "/favicon.ico", "/pwa-icons/icon-192x192.png", "/pwa-icons/icon-512x512.png"]) {
    const response = await request.get(path);
    expect(response.status()).toBe(200);
    expect((await response.body()).length).toBeGreaterThan(100);
  }
});

test("guest directed request keeps form and photos through login recovery, refresh and profile round-trip", async ({ page, request }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const builders = await (await request.get("/api/builders")).json();
  const builder = builders.find((entry: any) => !entry.isDisabled);
  expect(builder).toBeTruthy();
  await page.goto(`/create-order?type=dining_table&builderId=${builder.id}`);
  await expect(page.getByTestId("order-item-row")).toHaveCount(1);
  await page.getByLabel("Delivery ZIP code").fill("90210");
  await page.getByLabel("Width", { exact: true }).fill("72");
  await page.getByLabel("Height", { exact: true }).fill("30");
  await page.getByLabel("Depth", { exact: true }).fill("36");
  await page.locator('input[type="file"]').setInputFiles("client/public/pwa-icons/icon-192x192.png");
  await expect(page.getByRole("button", { name: /^Remove .+ reference photo \d+$/ })).toBeVisible();
  await page.getByLabel("Project Title").fill("Recovery verification table");
  await page.getByLabel("Project Description").fill("A solid wood table with room for six people.");
  await expect(page.getByRole("button", { name: "Exit order flow to home" })).toBeVisible();
  let requestedReturn = "";
  await page.route("**/api/login?**", async route => {
    requestedReturn = new URL(route.request().url()).searchParams.get("returnTo") || "";
    await route.fulfill({ contentType: "text/html", body: "<h1>Authentication handoff intercepted for testing</h1>" });
  });
  await page.getByRole("button", { name: "Sign in to submit", exact: true }).click();
  await expect.poll(() => requestedReturn).toContain(`builderId=${builder.id}`);
  expect(requestedReturn).toContain("resume=1");
  expect(await page.evaluate(() => Boolean(sessionStorage.getItem("orderDraft")))).toBe(true);
  await page.goto(requestedReturn);
  await expect(page.getByLabel("Project Title")).toHaveValue("Recovery verification table");
  await page.getByLabel("Project Title").fill("Updated recovery table");
  await expect.poll(() => page.evaluate(() => JSON.parse(sessionStorage.getItem("orderDraft") || "{}").form?.title)).toBe("Updated recovery table");
  await page.reload();
  await expect(page.getByLabel("Project Title")).toHaveValue("Updated recovery table");
  await page.goto(`/builder/${builder.id}`);
  await expect(page.locator("h1").first()).toBeVisible();
  await page.goBack();
  await expect(page.getByLabel("Project Title")).toHaveValue("Updated recovery table");
  await expect(page.getByRole("button", { name: /^Remove .+ reference photo \d+$/ })).toBeVisible();
  await expect(page.getByLabel("Width", { exact: true })).toHaveValue("72");
  await page.screenshot({ path: "tests/screenshots/oct-mobile-recovered-draft.png", fullPage: true });
});

test("callback errors return a recoverable page instead of raw token JSON", async ({ request, page }) => {
  const returnTo = "/create-order?resume=1";
  const response = await request.get("/api/callback?error=access_denied", {
    maxRedirects: 0,
    headers: { cookie: `built_login_return_to=${encodeURIComponent(returnTo)}` },
  });
  expect(response.status()).toBe(302);
  expect(response.headers().location).toBe(`/auth?error=sign_in_failed&returnTo=${encodeURIComponent(returnTo)}`);
  await page.goto(response.headers().location);
  await expect(page.getByRole("alert")).toContainText("Sign-in could not be completed");
  await expect(page.getByRole("link", { name: "Return to your request" })).toHaveAttribute("href", returnTo);
});

test("home map exposes real builder profiles and directed request links on desktop and mobile", async ({ page }) => {
  for (const viewport of [{ width: 1280, height: 900 }, { width: 390, height: 844 }]) {
    await page.setViewportSize(viewport);
    await page.goto("/");
    const map = page.locator(".leaflet-container").first();
    await map.scrollIntoViewIfNeeded();
    await expect.poll(() => map.locator(".leaflet-marker-icon").count()).toBeGreaterThan(0);
    const title = await map.evaluate(element => {
      const bounds = element.getBoundingClientRect();
      const marker = Array.from(element.querySelectorAll<HTMLElement>(".leaflet-marker-icon")).find(marker => {
        const rect = marker.getBoundingClientRect();
        return rect.left > bounds.left + 30 && rect.right < bounds.right - 10 &&
          rect.top > bounds.top + 30 && rect.bottom < bounds.bottom - 10;
      });
      return marker?.title;
    });
    expect(title).toBeTruthy();
    const catalogResponse = page.waitForResponse(response =>
      response.url().includes("/api/pieces?builderId=") && response.request().method() === "GET"
    );
    // At national zoom, several makers can share a location; keyboard selection
    // exercises Leaflet's accessible marker path without picking an obscured pin.
    await map.getByTitle(title!, { exact: true }).press("Enter");
    expect((await catalogResponse).status()).toBe(200);
    const profile = page.getByRole("link", { name: "View builder profile", exact: true });
    await expect(profile).toBeVisible();
    const profilePath = await profile.getAttribute("href");
    const builderId = profilePath!.split("/").pop();
    const contact = page.getByRole("link", { name: "Contact / Request this builder", exact: true });
    await expect(contact).toHaveAttribute("href", `/create-order?builderId=${builderId}`);
    await expect(page.getByRole("region", { name: "Catalog", exact: true })).toBeVisible();
    await expect(page.getByRole("region", { name: "Recent work", exact: true })).toBeAttached();
    await page.screenshot({ path: `tests/screenshots/oct-${viewport.width}-map-details.png`, fullPage: true });
    await contact.click();
    await expect(page).toHaveURL(new RegExp(`/create-order\\?builderId=${builderId}$`));
    await expect(page.getByTestId("order-item-row")).toHaveCount(1);
    await expect(page.getByText("Your request is directed to", { exact: true })).toBeVisible();
    expect(await page.locator("body").innerText()).not.toMatch(/\b(emerging|master builder|expert builder|amateur|hobbyist)\b/i);
  }
});

test("catalog cards show piece details and support keyboard and arrow scrolling", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  // Isolated UI fixtures exercise a populated rail without modifying real catalogs.
  await page.route("**/api/pieces?**", route => route.fulfill({
    json: [1, 2, 3].map(id => ({
      id, title: `Carousel test piece ${id}`, description: "Solid walnut dining table",
      category: "tables", materials: ["Walnut"], dimensions: '72" W × 30" H',
      finish: "Oil", primaryImageUrl: "/pwa-icons/icon-192x192.png",
    })),
  }));
  await page.goto("/");
  const map = page.locator(".leaflet-container").first();
  await map.scrollIntoViewIfNeeded();
  await expect.poll(() => map.locator(".leaflet-marker-icon").count()).toBeGreaterThan(0);
  await map.locator(".leaflet-marker-icon").first().press("Enter");
  const rail = page.getByRole("region", { name: /^Catalog carousel/ });
  await expect(rail).toBeVisible();
  await expect(rail.getByText("Carousel test piece 1", { exact: true })).toBeVisible();
  await expect(rail.getByText('72" W × 30" H', { exact: true }).first()).toBeVisible();
  await expect(rail.getByRole("link").first()).toHaveAttribute("href", "/pieces/1");
  await rail.press("ArrowRight");
  await expect.poll(() => rail.evaluate(element => element.scrollLeft)).toBeGreaterThan(0);
  const back = page.getByRole("button", { name: "Scroll Catalog backward", exact: true });
  await expect(back).toBeEnabled();
  await back.click();
  await expect.poll(() => rail.evaluate(element => element.scrollLeft)).toBe(0);
  await page.screenshot({ path: "tests/screenshots/oct-mobile-catalog-fixture.png", fullPage: true });
});

test("successful directed submission includes builder ID and opens the registered order route", async ({ page, request }) => {
  const builders = await (await request.get("/api/builders")).json();
  const builder = builders.find((entry: any) => !entry.isDisabled);
  const orderId = "00000000-0000-4000-8000-000000000009";
  await page.addInitScript(({ builderId }) => {
    sessionStorage.setItem("orderDraft", JSON.stringify({
      builderId, step: 2,
      form: { zipCode: "90210", title: "UI-only submission test", description: "A table for six people in walnut.", budget: "", finish: "", options: [] },
      items: [{ id: "test-item", category: "dining_table", name: "Dining Table", quantity: 1, widthIn: "72", heightIn: "30", depthIn: "36", woodSpecies: "Walnut" }],
    }));
  }, { builderId: builder.id });
  await page.route("**/api/auth/user", route => route.fulfill({
    json: { id: "test-only-buyer", email: "test@example.invalid", firstName: "Test", userType: "buyer" },
  }));
  let postedBody = "";
  await page.route("**/api/orders", async route => {
    if (route.request().method() !== "POST") return route.fulfill({ json: [] });
    postedBody = route.request().postDataBuffer()?.toString() || "";
    await route.fulfill({ json: { id: orderId, status: "submitted", builderId: builder.id } });
  });
  await page.route(`**/api/orders/${orderId}`, route => route.fulfill({
    json: { id: orderId, title: "UI-only submission test", description: "A table for six people in walnut.", status: "submitted", buyerId: "test-only-buyer", builderId: builder.id, createdAt: new Date().toISOString(), imageUrls: [] },
  }));
  await page.goto("/create-order?resume=1");
  await expect(page.getByLabel("Project Title")).toHaveValue("UI-only submission test");
  await page.getByRole("button", { name: "Submit Request", exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`/orders/${orderId}$`));
  expect(postedBody).toContain(`name="builderId"\r\n\r\n${builder.id}`);
  expect(await page.evaluate(() => sessionStorage.getItem("orderDraft"))).toBeNull();
});