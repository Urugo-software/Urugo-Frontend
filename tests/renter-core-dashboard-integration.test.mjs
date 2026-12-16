import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  buildAgreementTextSummary,
  countActionableRenterDebtReports,
  formatLeasePropertyAddress,
  formatRenterProfileAddress,
  mapBackendLeaseStatusToLabel,
  RENTER_PASSWORD_POLICY_REGEX,
  selectPrimaryRenterLease,
  validateRenterPasswordChange,
} from "../utils/renter-core.ts";

const rootDir = process.cwd();
const read = (rel) => readFileSync(path.join(rootDir, rel), "utf8");

function flattenKeys(obj, prefix = "") {
  const keys = [];
  for (const [k, v] of Object.entries(obj)) {
    const full = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === "object" && !Array.isArray(v)) {
      keys.push(...flattenKeys(v, full));
    } else {
      assert.equal(typeof v, "string", `Expected string for key ${full}`);
      assert.ok(v.trim().length > 0, `Empty translation for key ${full}`);
      keys.push(full);
    }
  }
  return keys.sort();
}

test("renter core API clients wire verified backend endpoints without inventing PATCH /api/renter/me", () => {
  const renterApi = read("lib/api/renter.api.ts");
  assert.match(renterApi, /api\.get<DataEnvelope<RenterProfileDto>>\("\/api\/renter\/me"\)/);
  assert.match(renterApi, /"\/api\/renter\/leases"/);
  assert.match(renterApi, /`\/api\/renter\/leases\/\$\{encodeURIComponent\(leaseId\)\}`/);
  assert.match(renterApi, /"\/api\/renter\/auth\/change-password"/);
  assert.match(renterApi, /currentPassword:\s*payload\.currentPassword/);
  assert.match(renterApi, /newPassword:\s*payload\.newPassword/);
  assert.match(renterApi, /confirmPassword:\s*payload\.confirmPassword/);
  assert.equal(/patch\s*\(\s*["'`]\/api\/renter\/me/i.test(renterApi), false);

  const agreementApi = read("lib/api/lease-agreements.api.ts");
  assert.match(agreementApi, /"\/api\/renter\/agreements"/);
  assert.match(agreementApi, /`\/api\/renter\/agreements\/\$\{encodeURIComponent\(id\)\}`/);
  assert.match(agreementApi, /`\/api\/renter\/agreements\/\$\{encodeURIComponent\(id\)\}\/review`/);
});

test("renter password policy and validator match exact backend rules", () => {
  assert.equal(RENTER_PASSWORD_POLICY_REGEX.test("Urugo@2026"), true);
  assert.equal(RENTER_PASSWORD_POLICY_REGEX.test("short1A@"), true);
  assert.equal(RENTER_PASSWORD_POLICY_REGEX.test("short1A"), false);
  assert.equal(RENTER_PASSWORD_POLICY_REGEX.test("alllower1@"), false);
  assert.equal(RENTER_PASSWORD_POLICY_REGEX.test("ALLUPPER1@"), false);
  assert.equal(RENTER_PASSWORD_POLICY_REGEX.test("NoDigits@@"), false);
  assert.equal(RENTER_PASSWORD_POLICY_REGEX.test("BadChar#1Aa"), false);

  assert.deepEqual(
    validateRenterPasswordChange({ currentPassword: "", newPassword: "Urugo@2026", confirmPassword: "Urugo@2026" }),
    { valid: false, error: "currentRequired" },
  );
  assert.deepEqual(
    validateRenterPasswordChange({ currentPassword: "Old@1234", newPassword: "Short@1", confirmPassword: "Short@1" }),
    { valid: false, error: "newMin" },
  );
  assert.deepEqual(
    validateRenterPasswordChange({ currentPassword: "Old@1234", newPassword: "weakpassword", confirmPassword: "weakpassword" }),
    { valid: false, error: "newRequirements" },
  );
  assert.deepEqual(
    validateRenterPasswordChange({ currentPassword: "Old@1234", newPassword: "Urugo@2026", confirmPassword: "Urugo@2027" }),
    { valid: false, error: "confirmMismatch" },
  );
  assert.deepEqual(
    validateRenterPasswordChange({ currentPassword: "Old@1234", newPassword: "Urugo@2026", confirmPassword: "Urugo@2026" }),
    { valid: true },
  );
});

test("renter core helpers map profile address, lease selection, debt counts, and agreement summaries cleanly", () => {
  assert.equal(
    formatRenterProfileAddress({
      address: "KG 12 Ave",
      cell: "Kamatamu",
      sector: "Kacyiru",
      district: "Gasabo",
      city: "Kigali",
      province: "Kigali",
      country: "Rwanda",
    }),
    "KG 12 Ave, Kamatamu, Kacyiru, Gasabo, Kigali, Rwanda",
  );

  assert.equal(
    formatLeasePropertyAddress({
      address: "KG 182 St",
      sector: "Kimironko",
      district: "Gasabo",
      city: "Kigali",
      province: null,
    }),
    "KG 182 St, Kimironko, Gasabo, Kigali",
  );

  const leases = [
    { id: "l-ended", status: "TERMINATED", isActive: false },
    { id: "l-active", status: "ACTIVE", isActive: true },
  ];
  assert.equal(selectPrimaryRenterLease(leases)?.id, "l-active");
  assert.equal(selectPrimaryRenterLease(leases, "l-ended")?.id, "l-ended");
  assert.equal(selectPrimaryRenterLease([]), null);

  const count = countActionableRenterDebtReports([
    { policy: { effectiveState: "ACTIVE", isRestricting: true, isVisibleToOtherLandlords: true, disputeSuspended: false, disputeExpiredUnresolved: false, canDispute: true, disputeSuspensionEndsAt: null } },
    { policy: { effectiveState: "DISPUTED_SUSPENDED", isRestricting: false, isVisibleToOtherLandlords: false, disputeSuspended: true, disputeExpiredUnresolved: false, canDispute: false, disputeSuspensionEndsAt: "2026-12-22T00:00:00Z" } },
    { policy: { effectiveState: "SETTLED", isRestricting: false, isVisibleToOtherLandlords: false, disputeSuspended: false, disputeExpiredUnresolved: false, canDispute: false, disputeSuspensionEndsAt: null } },
    { policy: { effectiveState: "WITHDRAWN", isRestricting: false, isVisibleToOtherLandlords: false, disputeSuspended: false, disputeExpiredUnresolved: false, canDispute: false, disputeSuspensionEndsAt: null } },
  ]);
  assert.equal(count, 2);

  assert.equal(mapBackendLeaseStatusToLabel("ACTIVE"), "Active");
  assert.equal(mapBackendLeaseStatusToLabel("GRACE_PERIOD"), "Grace Period");
  assert.equal(mapBackendLeaseStatusToLabel("TERMINATED"), "Terminated");

  const summary = buildAgreementTextSummary(
    {
      id: "agr-1",
      leaseId: "lease-1",
      landlordId: "ll-1",
      renterId: "rt-1",
      templateId: null,
      referenceNumber: "AGR-2026-001",
      language: "en",
      status: "SENT_FOR_REVIEW",
      version: 2,
      articles: [{ id: "a1", number: 1, title: "Rent", content: "Pay monthly.", isStandard: true, isCustom: false }],
      sentForReviewAt: null,
      renterReviewedAt: null,
      renterReviewNote: null,
      createdAt: "2026-12-01T00:00:00Z",
      updatedAt: "2026-12-02T00:00:00Z",
      landlord: { id: "ll-1", name: "Alice Landlord", email: "alice@example.com", phoneNumber: "+250788000001" },
      renter: { id: "rt-1", name: "Bob Renter", email: "bob@example.com", phoneNumber: "+250788000002" },
      lease: {
        id: "lease-1",
        startDate: "2026-01-01T00:00:00Z",
        endDate: null,
        monthlyRent: 250000,
        securityDeposit: 250000,
        paymentFrequency: "MONTHLY",
        paymentDueDay: 5,
        includesWater: true,
        includesElectricity: false,
        status: "ACTIVE",
        property: { id: "p-1", title: "Kacyiru Residence", address: "KG 5 Ave", city: "Kigali", district: "Gasabo", property_type: "Apartment" },
        unit: { id: "u-1", displayName: "Unit B2" },
      },
    },
    "250,000 RWF",
    "250,000 RWF",
  );
  assert.match(summary, /AGR-2026-001/);
  assert.match(summary, /Kacyiru Residence \(Unit B2\)/);
  assert.match(summary, /Alice Landlord/);
  assert.match(summary, /Bob Renter/);
  assert.match(summary, /Article 1: Rent/);
});

test("all targeted renter core components stay <= 120 lines and remove mock workspace stores", () => {
  const targeted = [
    "components/dashboard/renter/overview/RenterOverviewDashboard.tsx",
    "components/dashboard/renter/overview/RenterGreetingHeader.tsx",
    "components/dashboard/renter/overview/RenterRecentUpdatesCard.tsx",
    "components/dashboard/renter/lease/RenterLeaseView.tsx",
    "components/dashboard/renter/lease/LeasePageHeader.tsx",
    "components/dashboard/renter/lease/LeaseDetailsGrid.tsx",
    "components/dashboard/renter/lease/LeaseAgreementSection.tsx",
    "components/dashboard/renter/lease/LeaseAgreementViewerModal.tsx",
    "components/dashboard/renter/lease/LeaseAgreementReviewActions.tsx",
    "components/dashboard/renter/settings/ProfileInfoForm.tsx",
    "components/dashboard/renter/settings/ChangePasswordForm.tsx",
  ];

  for (const rel of targeted) {
    const src = read(rel);
    const lines = src.split(/\r?\n/).length;
    assert.ok(lines <= 120, `${rel} has ${lines} lines (must be <= 120)`);
    assert.equal(src.includes("useRenterWorkspace"), false, `${rel} must not use useRenterWorkspace`);
    assert.equal(src.includes("useLandlordWorkspace"), false, `${rel} must not use useLandlordWorkspace`);
  }
});

test("RenterOverviewDashboard wires real profile, leases, stats, and debt reports", () => {
  const src = read("components/dashboard/renter/overview/RenterOverviewDashboard.tsx");
  assert.match(src, /useRenterDashboardStatsQuery/);
  assert.match(src, /useRenterProfile/);
  assert.match(src, /useRenterLeaseDetails/);
  assert.match(src, /useRenterDebtReports/);
  assert.match(src, /countActionableRenterDebtReports/);
});

test("RenterLeaseView and agreement viewer wire real leases, detail, agreements, and review endpoints", () => {
  const leaseView = read("components/dashboard/renter/lease/RenterLeaseView.tsx");
  assert.match(leaseView, /useRenterLeaseDetails/);
  assert.match(leaseView, /useRenterLeaseDetail/);
  assert.match(leaseView, /useRenterLeaseAgreements/);
  assert.match(leaseView, /SectionLoading/);
  assert.match(leaseView, /SectionError/);
  assert.match(leaseView, /LeaseEmptyState/);

  const viewer = read("components/dashboard/renter/lease/LeaseAgreementViewerModal.tsx");
  assert.match(viewer, /useRenterLeaseAgreement/);
  assert.match(viewer, /LeaseAgreementReviewActions/);

  const reviewActions = read("components/dashboard/renter/lease/LeaseAgreementReviewActions.tsx");
  assert.match(reviewActions, /useSubmitRenterAgreementReview/);
  assert.match(reviewActions, /REVIEWABLE_LEASE_STATUSES/);
  assert.match(reviewActions, /REQUEST_CHANGES/);
  assert.match(reviewActions, /APPROVE/);
});

test("ProfileInfoForm is strictly read-only from GET /api/renter/me and ChangePasswordForm uses live password endpoint", () => {
  const profileSrc = read("components/dashboard/renter/settings/ProfileInfoForm.tsx");
  assert.match(profileSrc, /useRenterProfile/);
  assert.match(profileSrc, /SectionLoading/);
  assert.match(profileSrc, /SectionError/);
  assert.equal(profileSrc.includes("<form"), false, "ProfileInfoForm must be read-only without a form");
  assert.equal(profileSrc.includes("useUpdateRenterProfile"), false);
  assert.equal(profileSrc.includes("PATCH"), false);

  const mutationsSrc = read("hooks/mutate/useRenterMutations.ts");
  assert.equal(mutationsSrc.includes("useUpdateRenterProfile"), false);

  const pwdSrc = read("components/dashboard/renter/settings/ChangePasswordForm.tsx");
  assert.match(pwdSrc, /useChangeRenterPassword/);
  assert.match(pwdSrc, /RENTER_PASSWORD_POLICY_REGEX/);
  assert.match(pwdSrc, /extractApiErrorMessage/);
  assert.match(pwdSrc, /reset\(\)/);
  assert.equal(pwdSrc.includes("previewNotice"), false);
});

test("EN and RW renter translations remain in 100% key parity", () => {
  const enRenter = JSON.parse(read("messages/en/renter.json"));
  const rwRenter = JSON.parse(read("messages/rw/renter.json"));
  assert.deepEqual(flattenKeys(enRenter), flattenKeys(rwRenter));
});
