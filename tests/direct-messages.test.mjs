import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  buildConversationDisplayItems,
  getShortLeaseRef,
  resolveActiveConversationId,
} from "../utils/direct-messages.ts";

const makeConv = (overrides = {}) => ({
  id: "conv-1",
  leaseId: "lease-aaaa1111",
  landlordId: "ll-1",
  renterId: "rt-1",
  lastMessageAt: null,
  propertyTitle: "Bright Studio Apartment",
  propertyAddress: "KN 1",
  counterparty: {
    id: "ll-1",
    name: "Jean Landlord",
    email: "ll@example.test",
    phoneNumber: null,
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

  // Separate rows with independent unread counts (never summed!)
  assert.equal(items[0].conversation.id, "conv-a");
  assert.equal(items[0].conversation.unreadCount, 2);
  assert.equal(items[0].hasMultipleLeasesForProperty, true);
  assert.equal(items[0].leaseShortRef, "…3wy440");

  assert.equal(items[1].conversation.id, "conv-b");
  assert.equal(items[1].conversation.unreadCount, 1);
  assert.equal(items[1].hasMultipleLeasesForProperty, true);
  assert.equal(items[1].leaseShortRef, "…rnm7p6");

  // Different property stays unaffected (no redundant lease suffix)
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
  assert.equal(resolveActiveConversationId(list, null, null, null), "conv-a");
  assert.equal(resolveActiveConversationId([], null, null, null), null);
});

test("EN and RW common.directMessages translations stay in complete parity and components use the correct namespace", () => {
  const root = path.resolve(import.meta.dirname, "..");
  const en = JSON.parse(fs.readFileSync(path.join(root, "messages/en/common.json"), "utf8"));
  const rw = JSON.parse(fs.readFileSync(path.join(root, "messages/rw/common.json"), "utf8"));

  assert.deepEqual(
    Object.keys(en.directMessages).sort(),
    Object.keys(rw.directMessages).sort(),
  );
  assert.equal(typeof en.directMessages.leaseRef, "string");
  assert.equal(typeof rw.directMessages.leaseRef, "string");

  for (const rel of [
    "components/dashboard/messages/ConversationSidebar.tsx",
    "components/dashboard/messages/ConversationThread.tsx",
    "components/dashboard/messages/DirectMessagesWorkspace.tsx",
  ]) {
    const src = fs.readFileSync(path.join(root, rel), "utf8");
    assert.equal(src.includes('useTranslations("common.directMessages")'), true, rel);
  }
});
