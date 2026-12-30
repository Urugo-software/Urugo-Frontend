import assert from "node:assert/strict";
import test from "node:test";
import {
  applyPartyConsentDecision,
  canExecuteApproval,
  computeApprovalStatus,
  filterActionablePartyConsents,
  getApprovingPartyNames,
  getEffectiveApprovalStatus,
  isActionablePendingApproval,
  isServiceModeChangeStale,
  validateServiceModeChangeRequest,
} from "../utils/admin-approvals.ts";
import { computeAdminOverviewSummary } from "../utils/admin-metrics.ts";
import {
  assertAdminPermission,
  hasRolePermission,
  normalizeSystemRole,
  ROLE_CAPABILITIES,
  validatePolicyInput,
} from "../utils/admin-permissions.ts";

// ---------------------------------------------------------------------------
// Minimal inline fixtures – avoids importing admin-seed-data.ts which has
// a runtime dependency on buildExpiryIso that the Node --test runner cannot
// resolve through path aliases.
// ---------------------------------------------------------------------------

/** APR-901: lease edit, landlord already approved, renter still Pending */
const mockApprovalPendingRenter = {
  id: "APR-901",
  actionType: "lease_material_edit",
  title: "Adjust monthly rent & extend lease end date",
  targetType: "lease",
  targetId: "LS-23041",
  initiatedBy: "Nadia Kamanzi",
  reason: "Agreed renewal adjustment requested via landlord support ticket.",
  evidenceRef: "SUP-2026-114",
  createdAt: new Date(Date.now() - 86_400_000).toISOString(),
  expiresAt: new Date(Date.now() + 7 * 86_400_000).toISOString(),
  status: "Pending Consent",
  landlordConsent: {
    required: true,
    partyId: "usr-lnd-1",
    partyName: "Emmanuel Ntaganda",
    status: "Approved",
    respondedAt: new Date(Date.now() - 43_200_000).toISOString(),
    note: "Confirmed agreed renewal rate.",
  },
  renterConsent: {
    required: true,
    partyId: "usr-rnt-1",
    partyName: "Aline Mukamana",
    status: "Pending",
  },
  payload: { summary: "Update rent and extend end date." },
};

/** APR-902: service-mode change, landlord consent still Pending */
const mockApprovalPendingLandlord = {
  id: "APR-902",
  actionType: "landlord_service_mode_change",
  title: "Upgrade landlord service mode to Full Management",
  targetType: "user",
  targetId: "usr-lnd-2",
  initiatedBy: "Nadia Kamanzi",
  reason: "Landlord requested assistance enabling managed tenancies.",
  evidenceRef: "ONB-2026-042",
  createdAt: new Date(Date.now() - 172_800_000).toISOString(),
  expiresAt: new Date(Date.now() + 7 * 86_400_000).toISOString(),
  status: "Pending Consent",
  landlordConsent: {
    required: true,
    partyId: "usr-lnd-2",
    partyName: "Eric Niyonzima",
    status: "Pending",
  },
  renterConsent: {
    required: false,
    partyId: "",
    partyName: "",
    status: "Approved",
  },
  payload: { summary: "Switch service mode to Full Management." },
};

const mockUsers = [
  { id: "usr-adm-1", role: "SUPER_ADMIN", status: "Active", propertiesCount: 0, activeLeasesCount: 0 },
  { id: "usr-lnd-1", role: "LANDLORD", status: "Active",    propertiesCount: 3, activeLeasesCount: 2 },
  { id: "usr-lnd-2", role: "LANDLORD", status: "Suspended", propertiesCount: 1, activeLeasesCount: 0 },
  { id: "usr-rnt-1", role: "RENTER",   status: "Active",    propertiesCount: 0, activeLeasesCount: 1 },
  { id: "usr-rnt-2", role: "RENTER",   status: "Active",    propertiesCount: 0, activeLeasesCount: 0 },
];

const mockProperties = [
  { id: "UR-10231", verification: "Verified",         status: "Active"  },
  { id: "UR-10232", verification: "Pending",           status: "Active"  },
  { id: "UR-10233", verification: "Needs Information", status: "Active"  },
  { id: "UR-10234", verification: "Verified",          status: "Inactive" },
];

const mockLeases = [
  { id: "LS-23041", status: "Active"      },
  { id: "LS-23042", status: "Ending Soon" },
  { id: "LS-23043", status: "Expired"     },
];

const mockPayments = [
  { id: "PAY-1", status: "Successful", amountRwf: 180_000 },
  { id: "PAY-2", status: "Successful", amountRwf: 145_000 },
  { id: "PAY-3", status: "Pending",    amountRwf:  95_000 },
  { id: "PAY-4", status: "Failed",     amountRwf:  60_000 },
];

const mockCases = [
  { id: "CS-1", status: "Open"      },
  { id: "CS-2", status: "Escalated" },
  { id: "CS-3", status: "Resolved"  },
];

const mockRenterHistory = [
  { id: "RH-1", status: "Reported"  },
  { id: "RH-2", status: "Cleared"   },
  { id: "RH-3", status: "Disputed"  },
];

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

test("system maintains SUPER_ADMIN, BUSINESS, DEVELOPER, LANDLORD, RENTER roles with empty default grants for BUSINESS/DEVELOPER", () => {
  assert.deepEqual(Object.keys(ROLE_CAPABILITIES).sort(), [
    "BUSINESS",
    "DEVELOPER",
    "LANDLORD",
    "RENTER",
    "SUPER_ADMIN",
  ]);
  assert.equal(hasRolePermission("SUPER_ADMIN", "admin:access"), true);
  assert.equal(hasRolePermission("SUPER_ADMIN", "approvals:initiate"), true);
  assert.equal(hasRolePermission("BUSINESS", "admin:access"), false);
  assert.equal(hasRolePermission("DEVELOPER", "admin:access"), false);
  assert.equal(hasRolePermission("LANDLORD", "admin:access"), false);
  assert.equal(hasRolePermission("RENTER", "admin:access"), false);
  assert.equal(hasRolePermission("LANDLORD", "consent:respond"), true);
  assert.equal(hasRolePermission("RENTER", "consent:respond"), true);
  assert.throws(() => assertAdminPermission("LANDLORD", "users:manage"));
  assert.equal(normalizeSystemRole("super_admin"), "SUPER_ADMIN");
  assert.equal(normalizeSystemRole("business"), "BUSINESS");
  assert.equal(normalizeSystemRole("developer"), "DEVELOPER");
  assert.equal(normalizeSystemRole("renter"), "RENTER");
  assert.equal(normalizeSystemRole("unknown"), "LANDLORD");
});

test("sensitive operation policy requires reason and evidence where mandated", () => {
  assert.equal(
    validatePolicyInput("verify_property", { reason: "ok" }).valid,
    false,
  );
  assert.equal(
    validatePolicyInput("verify_property", { reason: "Deed verified" }).valid,
    true,
  );
  assert.equal(
    validatePolicyInput("request_financial_adjustment", {
      reason: "Confirmed duplicate charge",
      evidenceRef: "",
    }).valid,
    false,
  );
  assert.equal(
    validatePolicyInput("request_financial_adjustment", {
      reason: "Confirmed duplicate charge",
      evidenceRef: "MM-61A29",
    }).valid,
    true,
  );
});

test("approval request cannot execute until all required parties approve", () => {
  const req = mockApprovalPendingRenter;
  assert.equal(req.status, "Pending Consent");
  assert.equal(canExecuteApproval(req).allowed, false);

  const rejected = applyPartyConsentDecision(
    req,
    "renter",
    "Rejected",
    "Rent increase not agreed",
  );
  assert.equal(rejected.status, "Rejected");
  assert.equal(canExecuteApproval(rejected).allowed, false);

  const approved = applyPartyConsentDecision(req, "renter", "Approved");
  assert.equal(approved.status, "Approved");
  assert.equal(canExecuteApproval(approved).allowed, true);
});

test("expired approval request is blocked from execution", () => {
  const req = {
    ...mockApprovalPendingLandlord,
    expiresAt: new Date(Date.now() - 10_000).toISOString(),
  };
  assert.equal(computeApprovalStatus(req), "Expired");
  assert.equal(canExecuteApproval(req).allowed, false);
});

test("computeAdminOverviewSummary derives verifiable counts from records", () => {
  const summary = computeAdminOverviewSummary({
    users: mockUsers,
    properties: mockProperties,
    leases: mockLeases,
    payments: mockPayments,
    cases: mockCases,
    approvals: [mockApprovalPendingRenter, mockApprovalPendingLandlord],
    renterHistory: mockRenterHistory,
  });

  assert.equal(summary.totalUsers, mockUsers.length);           // 5
  assert.equal(summary.totalProperties, mockProperties.length); // 4
  assert.equal(summary.pendingApprovalsCount, 2);               // both "Pending Consent"
  assert.equal(summary.successfulVolumeRwf, 325_000);           // 180k + 145k
});

test("terminal approval states ignore subsequent consent mutations and report approving parties accurately", () => {
  const cancelled = { ...mockApprovalPendingRenter, status: "Cancelled" };
  const afterAttempt = applyPartyConsentDecision(
    cancelled,
    "renter",
    "Approved",
  );
  assert.equal(afterAttempt.status, "Cancelled");
  assert.equal(canExecuteApproval(afterAttempt).allowed, false);

  const approvedBoth = applyPartyConsentDecision(
    mockApprovalPendingRenter,
    "renter",
    "Approved",
  );
  assert.deepEqual(getApprovingPartyNames(approvedBoth), [
    "Landlord: Emmanuel Ntaganda",
    "Renter: Aline Mukamana",
  ]);
});

test("service-mode upgrade validation allows Listing-Only, blocks Full Management, and prevents duplicates", () => {
  const users = [
    { id: "usr-lnd-listing", role: "LANDLORD", serviceMode: "listing_only" },
    { id: "usr-lnd-managed", role: "LANDLORD", serviceMode: "managed" },
    { id: "usr-rnt-1", role: "RENTER" },
  ];

  // 1. Listing-Only landlord can request upgrade to Full Management
  assert.deepEqual(
    validateServiceModeChangeRequest({
      landlordId: "usr-lnd-listing",
      newServiceMode: "managed",
      users,
      approvals: [],
    }),
    { valid: true },
  );

  // 2. Full Management landlord cannot request another upgrade
  const alreadyManaged = validateServiceModeChangeRequest({
    landlordId: "usr-lnd-managed",
    newServiceMode: "managed",
    users,
    approvals: [],
  });
  assert.equal(alreadyManaged.valid, false);
  assert.match(alreadyManaged.error, /already in Full Management/i);

  // 3. Duplicate active pending upgrade request is blocked
  const activeUpgradeReq = {
    ...mockApprovalPendingLandlord,
    id: "APR-902",
    targetId: "usr-lnd-listing",
    landlordConsent: {
      ...mockApprovalPendingLandlord.landlordConsent,
      partyId: "usr-lnd-listing",
    },
    payload: {
      landlordId: "usr-lnd-listing",
      newServiceMode: "managed",
      summary: "Switch service mode from Listing-Only to Full Management.",
    },
  };
  const duplicateCheck = validateServiceModeChangeRequest({
    landlordId: "usr-lnd-listing",
    newServiceMode: "managed",
    users,
    approvals: [activeUpgradeReq],
  });
  assert.equal(duplicateCheck.valid, false);
  assert.match(duplicateCheck.error, /already exists/i);

  // Non-landlord rejected
  const nonLandlord = validateServiceModeChangeRequest({
    landlordId: "usr-rnt-1",
    newServiceMode: "managed",
    users,
    approvals: [],
  });
  assert.equal(nonLandlord.valid, false);
});

test("stale Full Management upgrade requests cannot be approved or exposed as actionable pending approvals, while valid requests and rejections still work", () => {
  const apr902 = {
    ...mockApprovalPendingLandlord,
    id: "APR-902",
    targetId: "usr-lnd-2",
    landlordConsent: {
      ...mockApprovalPendingLandlord.landlordConsent,
      partyId: "usr-lnd-2",
    },
    payload: {
      landlordId: "usr-lnd-2",
      landlordName: "Eric Niyonzima",
      newServiceMode: "managed",
      summary: "Switch service mode from Listing-Only to Full Management.",
    },
  };

  const listingUsers = [
    { id: "usr-lnd-2", role: "LANDLORD", serviceMode: "listing_only", status: "Active", propertiesCount: 1, activeLeasesCount: 0 },
  ];
  const upgradedUsers = [
    { id: "usr-lnd-2", role: "LANDLORD", serviceMode: "managed", status: "Active", propertiesCount: 1, activeLeasesCount: 0 },
  ];

  // Valid request when landlord is Listing-Only: actionable, approvable, and rejectable
  assert.equal(isServiceModeChangeStale(apr902, { users: listingUsers }), false);
  assert.equal(getEffectiveApprovalStatus(apr902, { users: listingUsers }), "Pending Consent");
  assert.equal(isActionablePendingApproval(apr902, { users: listingUsers }), true);

  const validApproved = applyPartyConsentDecision(apr902, "landlord", "Approved");
  assert.equal(canExecuteApproval(validApproved, Date.now(), { users: listingUsers }).allowed, true);

  // Concurrent / repeated approval after execution is blocked
  const executed = { ...validApproved, status: "Executed" };
  assert.equal(applyPartyConsentDecision(executed, "landlord", "Approved").status, "Executed");
  assert.equal(canExecuteApproval(executed, Date.now(), { users: listingUsers }).allowed, false);

  // Rejection continues to work and blocks execution
  const rejected = applyPartyConsentDecision(apr902, "landlord", "Rejected", "No longer needed");
  assert.equal(rejected.status, "Rejected");
  assert.equal(canExecuteApproval(rejected, Date.now(), { users: listingUsers }).allowed, false);
  assert.equal(applyPartyConsentDecision(rejected, "landlord", "Approved").status, "Rejected");

  // Once landlord is already in Full Management, APR-902 becomes stale and non-actionable
  assert.equal(isServiceModeChangeStale(apr902, { users: upgradedUsers }), true);
  assert.equal(getEffectiveApprovalStatus(apr902, { users: upgradedUsers }), "Cancelled");
  assert.equal(isActionablePendingApproval(apr902, { users: upgradedUsers }), false);
  assert.equal(canExecuteApproval(validApproved, Date.now(), { users: upgradedUsers }).allowed, false);

  // Admin overview summary excludes stale requests from pendingApprovalsCount
  const overviewWithStale = computeAdminOverviewSummary({
    users: upgradedUsers,
    properties: mockProperties,
    leases: mockLeases,
    payments: mockPayments,
    cases: mockCases,
    approvals: [apr902],
    renterHistory: mockRenterHistory,
  });
  assert.equal(overviewWithStale.pendingApprovalsCount, 0);

  // Party consent banner hides APR-902 from:
  // (a) a real authenticated landlord with a different ID
  assert.deepEqual(
    filterActionablePartyConsents([apr902], {
      party: "landlord",
      currentUserId: "real-landlord-cuid-123",
      currentServiceMode: "listing_only",
      users: listingUsers,
    }),
    [],
  );
  // (b) the matching landlord who is already in Full Management mode
  assert.deepEqual(
    filterActionablePartyConsents([apr902], {
      party: "landlord",
      currentUserId: "usr-lnd-2",
      currentServiceMode: "managed",
      users: listingUsers,
    }),
    [],
  );
  // (c) unauthenticated / loading session
  assert.deepEqual(
    filterActionablePartyConsents([apr902], {
      party: "landlord",
      currentUserId: null,
      currentServiceMode: "listing_only",
      users: listingUsers,
    }),
    [],
  );
  // (d) matching Listing-Only landlord DOES see the valid pending request
  assert.equal(
    filterActionablePartyConsents([apr902], {
      party: "landlord",
      currentUserId: "usr-lnd-2",
      currentServiceMode: "listing_only",
      users: listingUsers,
    }).length,
    1,
  );
});
