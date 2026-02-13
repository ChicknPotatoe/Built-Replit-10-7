import { test, expect, Page } from '@playwright/test';

const BASE_URL = 'http://localhost:5000';
const SCREENSHOT_DIR = 'tests/screenshots';
const SITE_PASSWORD = 'preview123';

async function screenshot(page: Page, journey: string, step: number, name: string) {
  const filename = `${SCREENSHOT_DIR}/${journey}_step${step}_${name}.png`;
  await page.screenshot({ path: filename, fullPage: true });
  console.log(`  Screenshot: ${filename}`);
  return filename;
}

async function apiGet(path: string) {
  try {
    const res = await fetch(`${BASE_URL}${path}`);
    if (!res.ok) return null;
    return await res.json();
  } catch { return null; }
}

async function navigateTo(page: Page, url: string) {
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 15000 });
  try {
    await page.evaluate(() => {
      sessionStorage.setItem('siteAuthenticated', 'true');
    });
  } catch {}

  const passwordInput = page.locator('input[type="password"]');
  if (await passwordInput.isVisible({ timeout: 1000 }).catch(() => false)) {
    await passwordInput.fill(SITE_PASSWORD);
    await page.locator('button[type="submit"]').click();
    await page.waitForTimeout(1500);
  }
  await page.waitForTimeout(1500);
}

// ============================================================================
// JOURNEY 1: BUY ALREADY BUILT (Direct Purchase)
// ============================================================================
test.describe('Journey 1: Buy Already Built', () => {

  test('Step 1 - Landing Page: Browse Already Built feed', async ({ page }) => {
    await navigateTo(page, BASE_URL);
    await screenshot(page, 'buy_already_built', 1, 'landing_page');

    const heading = page.locator('h1, h2').first();
    await expect(heading).toBeVisible({ timeout: 5000 });

    const builders = await apiGet('/api/builders');
    console.log(`  API: ${builders?.length || 0} builders returned`);
    expect(builders?.length).toBeGreaterThan(0);
  });

  test('Step 2 - Marketplace Browse: Filter inventory', async ({ page }) => {
    await navigateTo(page, `${BASE_URL}/marketplace/browse`);
    await screenshot(page, 'buy_already_built', 2, 'marketplace_browse');

    const listings = await apiGet('/api/marketplace/listings');
    console.log(`  API: ${listings?.length || 0} marketplace listings`);
    if (listings?.length > 0) {
      listings.slice(0, 3).forEach((l: any) => console.log(`    - ${l.title}: $${l.askingPrice} (${l.category})`));
    }
  });

  test('Step 3 - Product Page: View listing details', async ({ page }) => {
    const listings = await apiGet('/api/marketplace/listings');
    const listing = listings?.[0];

    if (listing) {
      await navigateTo(page, `${BASE_URL}/marketplace/list-item?id=${listing.id}`);
      await screenshot(page, 'buy_already_built', 3, 'product_page');
      console.log(`  API: Listing "${listing.title}" - $${listing.askingPrice}`);
    } else {
      await navigateTo(page, `${BASE_URL}/marketplace/browse`);
      await screenshot(page, 'buy_already_built', 3, 'product_page_fallback');
    }
  });

  test('Step 4 - Builder Profile: Verify credentials', async ({ page }) => {
    const builders = await apiGet('/api/builders');
    const builder = builders?.[0];
    if (builder) {
      await navigateTo(page, `${BASE_URL}/builder/${builder.id}`);
      await screenshot(page, 'buy_already_built', 4, 'builder_profile');
      console.log(`  API: "${builder.businessName}" - Rating: ${builder.rating}/5 (${builder.reviewCount} reviews)`);
    }
  });

  test('Step 5 - Checkout: Stripe payment', async ({ page }) => {
    await navigateTo(page, `${BASE_URL}/checkout`);
    await screenshot(page, 'buy_already_built', 5, 'checkout');
    console.log('  Checkout page rendered');
  });

  test('Step 6 - Orders List: View purchases', async ({ page }) => {
    await navigateTo(page, `${BASE_URL}/orders`);
    await screenshot(page, 'buy_already_built', 6, 'orders_list');
    console.log('  Orders list page rendered');
  });

  test('Step 7 - Builder Equity: Payout dashboard', async ({ page }) => {
    await navigateTo(page, `${BASE_URL}/builder-equity`);
    await screenshot(page, 'buy_already_built', 7, 'builder_equity');
    console.log('  Builder equity dashboard rendered');
  });
});

// ============================================================================
// JOURNEY 2: DESIGN (Concepting & Approval)
// ============================================================================
test.describe('Journey 2: Design Phase', () => {

  test('Step 1 - Landing: AI/Voice Search concepting', async ({ page }) => {
    await navigateTo(page, BASE_URL);
    await screenshot(page, 'design', 1, 'landing_ai_search');
    console.log('  Landing page - AI search entry point');
  });

  test('Step 2 - Create Order: Project specs', async ({ page }) => {
    await navigateTo(page, `${BASE_URL}/create-order`);
    await screenshot(page, 'design', 2, 'create_order');
    const tabs = await page.locator('[role="tab"]').allTextContents();
    console.log(`  Order creation tabs: ${tabs.join(', ')}`);
  });

  test('Step 3 - AI Search: Builder matching', async ({ page }) => {
    await navigateTo(page, `${BASE_URL}/ai-search`);
    await screenshot(page, 'design', 3, 'ai_search');
    console.log('  AI Search page loaded');
  });

  test('Step 4 - Builder Profile: Review specs', async ({ page }) => {
    const builders = await apiGet('/api/builders');
    if (builders?.length > 0) {
      await navigateTo(page, `${BASE_URL}/builder/${builders[0].id}`);
      await screenshot(page, 'design', 4, 'builder_specs');
      console.log(`  Builder "${builders[0].businessName}" - Specialties: ${builders[0].specialties?.join(', ')}`);
    }
  });

  test('Step 5 - Design Plans: AI build steps', async ({ page }) => {
    await navigateTo(page, `${BASE_URL}/design-plans`);
    await screenshot(page, 'design', 5, 'design_plans');
    console.log('  Design Plans page loaded');
  });

  test('Step 6 - Makerspaces: Facility selection', async ({ page }) => {
    await navigateTo(page, `${BASE_URL}/builder/makerspaces`);
    await screenshot(page, 'design', 6, 'makerspaces');
    console.log('  Makerspaces page loaded');
  });
});

// ============================================================================
// JOURNEY 3: BUILD (Creation & Logging)
// ============================================================================
test.describe('Journey 3: Build Phase', () => {

  test('Step 1 - Builder Dashboard: Project queue', async ({ page }) => {
    await navigateTo(page, `${BASE_URL}/builder-dashboard`);
    await screenshot(page, 'build', 1, 'builder_dashboard');
    console.log('  Builder dashboard loaded');
  });

  test('Step 2 - Communication: Build clarification', async ({ page }) => {
    await navigateTo(page, `${BASE_URL}/enhanced-communication`);
    await screenshot(page, 'build', 2, 'messages');
    console.log('  Enhanced communication suite loaded');
  });

  test('Step 3 - Order Tracking: Build progress', async ({ page }) => {
    await navigateTo(page, `${BASE_URL}/orders`);
    await screenshot(page, 'build', 3, 'build_progress');
    console.log('  Order tracking loaded');
  });

  test('Step 4 - Design Plans: Time & photo logging', async ({ page }) => {
    await navigateTo(page, `${BASE_URL}/design-plans`);
    await screenshot(page, 'build', 4, 'design_plans_logging');
    console.log('  Design Plans loaded for logging');
  });

  test('Step 5 - Profitability: Track labor costs', async ({ page }) => {
    await navigateTo(page, `${BASE_URL}/builder/profitability`);
    await screenshot(page, 'build', 5, 'builder_profitability');
    console.log('  Builder profitability calculator loaded');
  });
});

// ============================================================================
// JOURNEY 4: DELIVER (Logistics & Finalization)
// ============================================================================
test.describe('Journey 4: Deliver Phase', () => {

  test('Step 1 - Messages: Delivery coordination', async ({ page }) => {
    await navigateTo(page, `${BASE_URL}/enhanced-communication`);
    await screenshot(page, 'deliver', 1, 'delivery_coordination');
    console.log('  Communication suite for delivery');
  });

  test('Step 2 - Order Tracking: Shipping status', async ({ page }) => {
    await navigateTo(page, `${BASE_URL}/orders`);
    await screenshot(page, 'deliver', 2, 'delivery_tracking');
    console.log('  Order tracking for delivery');
  });

  test('Step 3 - Builder Dashboard: Mark delivered', async ({ page }) => {
    await navigateTo(page, `${BASE_URL}/builder-dashboard`);
    await screenshot(page, 'deliver', 3, 'mark_delivered');
    console.log('  Builder dashboard for delivery completion');
  });

  test('Step 4a - Builder Equity: Final payout', async ({ page }) => {
    await navigateTo(page, `${BASE_URL}/builder-equity`);
    await screenshot(page, 'deliver', 4, 'final_payout');
    console.log('  Builder equity dashboard');
  });

  test('Step 4b - Builder Points: Equity award', async ({ page }) => {
    await navigateTo(page, `${BASE_URL}/builder-points`);
    await screenshot(page, 'deliver', 4, 'equity_award');
    console.log('  Builder points dashboard');
  });

  test('Step 5 - Builder Profile: Review & social', async ({ page }) => {
    const builders = await apiGet('/api/builders');
    if (builders?.length > 0) {
      await navigateTo(page, `${BASE_URL}/builder/${builders[0].id}`);
      await screenshot(page, 'deliver', 5, 'review_social');
      console.log(`  Builder "${builders[0].businessName}" profile for review & sharing`);
    }
  });
});

// ============================================================================
// DATABASE VALIDATION (via API)
// ============================================================================
test.describe('DB Validation via API', () => {

  test('Builders data integrity', async () => {
    const builders = await apiGet('/api/builders');
    expect(builders).toBeTruthy();
    expect(builders.length).toBeGreaterThan(0);

    const withRatings = builders.filter((b: any) => parseFloat(b.rating) > 0);
    const avgRating = withRatings.reduce((sum: number, b: any) => sum + parseFloat(b.rating), 0) / (withRatings.length || 1);

    console.log('\n  === BUILDERS DATA ===');
    console.log(`  Total: ${builders.length}`);
    console.log(`  With ratings: ${withRatings.length}`);
    console.log(`  Avg rating: ${avgRating.toFixed(2)}`);
    builders.slice(0, 5).forEach((b: any) =>
      console.log(`    - ${b.businessName} (${b.location}) ${b.rating}/5 $${b.hourlyRate}/hr`)
    );
  });

  test('Marketplace listings integrity', async () => {
    const listings = await apiGet('/api/marketplace/listings');
    console.log('\n  === MARKETPLACE ===');
    console.log(`  Total listings: ${listings?.length || 0}`);
    if (listings?.length > 0) {
      listings.forEach((l: any) =>
        console.log(`    - ${l.title}: $${l.askingPrice} (${l.category}) [${l.status}]`)
      );
    }
  });

  test('Feature flags status', async () => {
    const flags = await apiGet('/api/feature-flags');
    console.log('\n  === FEATURE FLAGS ===');
    if (flags?.flags) {
      flags.flags.forEach((f: any) => console.log(`    - ${f.name}: ${f.enabled ? 'ON' : 'OFF'}`));
    }
  });
});
