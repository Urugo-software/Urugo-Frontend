import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
const root = process.cwd();
const read = (file) => readFileSync(path.join(root, file), "utf8");
test("renter discovery pages and dashboard shortcuts are removed", () => {
  const nav = read("data/dashboard-data.ts");
  const quick = read("components/dashboard/renter/overview/RenterQuickActionsCard.tsx");
  const greeting = read("components/dashboard/renter/overview/RenterGreetingHeader.tsx");
  const inquiries = read("components/dashboard/renter/discovery/RenterInquiriesView.tsx");
  const inquiryModal = read("components/dashboard/renter/discovery/RenterInquiryModal.tsx");
  const viewingModal = read("components/dashboard/renter/discovery/RenterViewingModal.tsx");
  assert.equal(nav.includes('href: "/renter/explore"'), false);
  assert.equal(nav.includes('href: "/renter/inquiries"'), false);
  assert.equal(quick.includes("/renter/explore"), false);
  assert.equal(quick.includes("/renter/inquiries"), false);
  assert.equal(greeting.includes("/renter/explore"), false);
  for (const source of [inquiries, inquiryModal, viewingModal]) {
    assert.equal(source.includes("/renter/explore"), false);
    assert.equal(source.includes("/renter/inquiries"), false);
    assert.match(source, /\/properties/);
  }
  assert.equal(existsSync(path.join(root, "app/(dashboard)/renter/explore/page.tsx")), false);
  assert.equal(existsSync(path.join(root, "app/(dashboard)/renter/inquiries/page.tsx")), false);
});
test("My Property and Documents use renter-owned live API data", () => {
  const property = read("components/dashboard/renter/property/RenterPropertyView.tsx");
  const docs = read("components/dashboard/renter/documents/RenterDocumentsView.tsx");
  const leaseApi = read("lib/api/renter.api.ts");
  const paymentApi = read("lib/api/renter-payments.api.ts");
  assert.match(property, /useRenterLeaseDetails/);
  assert.match(property, /useRenterLeaseDetail/);
  assert.match(property, /lease\.unit/);
  assert.match(property, /lease\.landlord\.name/);
  assert.equal(property.includes("useRenterWorkspace"), false);
  assert.match(docs, /useRenterPaymentsQuery/);
  assert.match(docs, /RenterAgreementReviewSection/);
  assert.match(docs, /payment\.receiptUrl/);
  assert.equal(docs.includes("useRenterWorkspace"), false);
  assert.match(leaseApi, /unit: \{/);
  assert.match(leaseApi, /landlord: \{ name: string \}/);
  assert.match(paymentApi, /receiptUrl: string \| null/);
});
