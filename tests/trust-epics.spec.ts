import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";

const BASE_URL = "http://localhost:5000";

test.describe("Trust epics", () => {
  test("the committed migration defines evidence storage and order concerns", async () => {
    const migration = await readFile("migrations/0004_builder_verification_and_order_disputes.sql", "utf8");
    const paymentMigration = await readFile("migrations/0005_payment_checkpoints.sql", "utf8");
    expect(migration).toContain('verification_identity_status');
    expect(migration).toContain('verification_license_status');
    expect(migration).toContain('CREATE TABLE IF NOT EXISTS "order_disputes"');
    expect(paymentMigration).toContain('CREATE TABLE IF NOT EXISTS "order_payment_checkpoints"');
  });

  test("public builder responses surface only evidence statuses", async ({ request }) => {
    const response = await request.get(`${BASE_URL}/api/builders`);
    expect(response.ok()).toBeTruthy();
    const builders = await response.json();
    expect(builders.length).toBeGreaterThan(0);
    expect(builders[0]).toHaveProperty("verificationInsuranceStatus");
    expect(builders[0]).toHaveProperty("verificationLicenseStatus");
    expect(builders[0]).not.toHaveProperty("verificationReviewedBy");
  });

  test("an unauthenticated visitor cannot file a concern", async ({ request }) => {
    const response = await request.post(`${BASE_URL}/api/orders/00000000-0000-0000-0000-000000000000/disputes`, {
      data: { reason: "other", details: "A concern that should never be accepted without a signed-in order participant." },
    });
    expect([401, 403]).toContain(response.status());
  });

  test("an unauthenticated visitor cannot create an arbitrary payment intent", async ({ request }) => {
    const response = await request.post(`${BASE_URL}/api/create-payment-intent`, {
      data: {
        orderId: "00000000-0000-0000-0000-000000000000",
        milestoneId: "deposit",
        amount: 1,
      },
    });
    expect([401, 403]).toContain(response.status());
  });
});