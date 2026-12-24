import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  buildConversationDisplayItems,
  getShortLeaseRef,
  mergeConversationMessages,
  resolveActiveConversationId,
} from "../utils/direct-messages.ts";

const makeConv = (overrides = {}) => ({
  id: "conv-1",
  leaseId: "lease-aaaa1111",
  leaseStatus: "ACTIVE",
  canSend: true,
  readOnlyReason: null,
  landlordId: "ll-1",
  renterId: "rt-1",
  lastMessageAt: null,
  propertyTitle: "Bright Studio Apartment",
  propertyAddress: "KN 1",
  counterparty: {
    id: "ll-1",
    name: "Jean Landlord",
    image: null,
  },
  lastMessage: null,
  unreadCount: 0,
  ...overrides,
});

test("two leases for the same property stay separate conversations with independent unread counts and lease context", () => {
  const leaseA = makeConv({ id: "conv-a", leaseId: "cmy095p9w000a24co923wy440", unreadCount: 2 });
  const leaseB = makeConv({ id: "conv-b", leaseId: "cmy0c8ovp000924gwpsrnm7p6", unreadCount: 1 });
  const otherProp = makeConv({
    id: "conv-c",
    leaseId: "lease-other999",
    propertyTitle: "Kacyiru Heights",
    unreadCount: 0,
  });

  const items = buildConversationDisplayItems([leaseA, leaseB, otherProp]);
  assert.equal(items.length, 3);
  assert.equal(items[0].conversation.id, "conv-a");
  assert.equal(items[0].conversation.unreadCount, 2);
  assert.equal(items[0].hasMultipleLeasesForProperty, true);
  assert.equal(items[0].leaseShortRef, "…3wy440");

  assert.equal(items[1].conversation.id, "conv-b");
  assert.equal(items[1].conversation.unreadCount, 1);
  assert.equal(items[1].hasMultipleLeasesForProperty, true);
  assert.equal(items[1].leaseShortRef, "…rnm7p6");

  assert.equal(items[2].conversation.id, "conv-c");
  assert.equal(items[2].hasMultipleLeasesForProperty, false);
  assert.equal(getShortLeaseRef("short"), "short");
});

test("resolveActiveConversationId respects explicit selection, ?conversationId, and ?leaseId without redirecting", () => {
  const leaseA = makeConv({ id: "conv-a", leaseId: "lease-1" });
  const leaseB = makeConv({ id: "conv-b", leaseId: "lease-2" });
  const list = [leaseA, leaseB];

  assert.equal(resolveActiveConversationId(list, "conv-b", "conv-a", "lease-1"), "conv-b");
  assert.equal(resolveActiveConversationId(list, null, "conv-b", "lease-1"), "conv-b");
  assert.equal(resolveActiveConversationId(list, null, null, "lease-2"), "conv-b");
  assert.equal(resolveActiveConversationId(list, null, "foreign-id", null), "conv-a");
  assert.equal(resolveActiveConversationId([], null, null, null), null);
});

test("mergeConversationMessages deduplicates overlapping pages and SSE events in chronological order", () => {
  const m1 = { id: "m1", conversationId: "c1", senderId: "u1", body: "1", readAt: null, createdAt: "2026-12-24T10:00:00.000Z" };
  const m2 = { id: "m2", conversationId: "c1", senderId: "u2", body: "2", readAt: null, createdAt: "2026-12-24T10:01:00.000Z" };
  const m3 = { id: "m3", conversationId: "c1", senderId: "u1", body: "3", readAt: null, createdAt: "2026-12-24T10:02:00.000Z" };

  const merged = mergeConversationMessages([m2, m3], [m1, m2]);
  assert.deepEqual(merged.map((m) => m.id), ["m1", "m2", "m3"]);
});

test("EN and RW common.directMessages translations stay in parity and awaitingRenterDesc avoids electronic signature claim", () => {
  const root = path.resolve(import.meta.dirname, "..");
  const en = JSON.parse(fs.readFileSync(path.join(root, "messages/en/common.json"), "utf8"));
  const rw = JSON.parse(fs.readFileSync(path.join(root, "messages/rw/common.json"), "utf8"));
  const enLandlord = JSON.parse(fs.readFileSync(path.join(root, "messages/en/landlord.json"), "utf8"));
  const rwLandlord = JSON.parse(fs.readFileSync(path.join(root, "messages/rw/landlord.json"), "utf8"));

  assert.deepEqual(
    Object.keys(en.directMessages).sort(),
    Object.keys(rw.directMessages).sort(),
  );
  assert.equal(enLandlord.agreements.preview.sidebar.awaitingRenterDesc.includes("electronic signature"), false);
  assert.equal(enLandlord.agreements.preview.sidebar.awaitingRenterDesc.includes("{renter}"), true);
  assert.equal(rwLandlord.agreements.preview.sidebar.awaitingRenterDesc.includes("umukono"), false);
  assert.equal(rwLandlord.agreements.preview.sidebar.awaitingRenterDesc.includes("{renter}"), true);
});
