import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { storage } from "../server/storage";
import { pool } from "../server/db";

// Development-only smoke test. No Auth0 requests, emails, or notifications.
const id = `storage-smoke|${randomUUID()}`;
const email = `${randomUUID()}@example.invalid`;
try {
  const created = await storage.createUser({
    auth0Id: id, email, firstName: "Storage", lastName: "Test",
    profileImageUrl: null, userType: "buyer",
    stripeCustomerId: null, stripeSubscriptionId: null,
  });
  assert.equal(String(created.id), id);
  assert.equal((await storage.getUserByEmail(email))?.email, email);
  assert.equal(String((await storage.getUserByAuth0Id(id))?.id), id);
  const updated = await storage.updateUser(id, { firstName: "Updated" });
  assert.equal(updated.firstName, "Updated");
  await assert.rejects(storage.updateUser(id, { auth0Id: "other-subject" }), /cannot be changed/);
  assert.equal(String((await storage.getUser(id))?.id), id);
  assert.equal((await storage.upsertUser({ id, email, lastName: "Upserted" })).lastName, "Upserted");
  assert.equal(created.auth0Id, undefined);
  const order = await storage.createOrder({
    buyerId: id as any, title: "Storage smoke test", description: "Development-only order",
    category: "dining_table", status: "submitted", imageUrls: [], materials: [],
  } as any);
  assert.equal(String(order.buyerId), id);
  const listed = await storage.getOrdersByUser(id);
  assert.equal(listed.some(entry => entry.id === order.id), true);
  assert.equal((await storage.getOrder(order.id))?.id, order.id);
  assert.equal((await storage.listOrdersByBuyer(id)).some(entry => entry.id === order.id), true);
  console.log("User CRUD, identity protection and string-ID order create/list/detail passed.");
} finally {
  await pool.query("DELETE FROM orders WHERE buyer_id = $1", [id]);
  await pool.query("DELETE FROM users WHERE id = $1", [id]);
  await pool.end();
}