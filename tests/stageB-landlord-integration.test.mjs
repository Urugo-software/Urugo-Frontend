import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  LANDLORD_PASSWORD_POLICY_REGEX,
  mapNotificationTypeToCategory,
} from "../utils/landlord-account.ts";

const rootDir = process.cwd();

test("Stage B: notification type mapper and password policy match backend contracts", () => {
  assert.equal(mapNotificationTypeToCategory("PAYMENT_DUE"), "payment");
  assert.equal(mapNotificationTypeToCategory("PAYMENT_OVERDUE"), "payment");
  assert.equal(mapNotificationTypeToCategory("LEASE_EXPIRING"), "tenancy");
  assert.equal(mapNotificationTypeToCategory("VIEWING_REQUESTED"), "viewing");
  assert.equal(mapNotificationTypeToCategory("RENTER_DEBT_DISPUTED"), "dispute");
  assert.equal(mapNotificationTypeToCategory("SYSTEM_UPDATE"), "system");

  assert.equal(LANDLORD_PASSWORD_POLICY_REGEX.test("StrongP@ss1"), true);
  assert.equal(LANDLORD_PASSWORD_POLICY_REGEX.test("weakpass1"), false);
  assert.equal(LANDLORD_PASSWORD_POLICY_REGEX.test("NoSymbol123"), false);
  assert.equal(LANDLORD_PASSWORD_POLICY_REGEX.test("Sh@1"), false);
});

test("Stage B: landlord notifications view and dashboard dropdown use live API without mock store", () => {
  const viewSrc = readFileSync(
    path.join(rootDir, "components/dashboard/landlord/notifications/LandlordNotificationsView.tsx"),
    "utf8",
  );
  assert.equal(viewSrc.includes("useLandlordWorkspace"), false);
  assert.match(viewSrc, /useLandlordNotifications/);
  assert.match(viewSrc, /useMarkLandlordNotificationRead/);
  assert.match(viewSrc, /useMarkAllLandlordNotificationsRead/);
  assert.match(viewSrc, /SectionLoading/);
  assert.match(viewSrc, /SectionError/);

  const cardSrc = readFileSync(
    path.join(rootDir, "components/dashboard/landlord/notifications/NotificationItemCard.tsx"),
    "utf8",
  );
  assert.equal(cardSrc.includes("SEED_NOTIF_IDS"), false);

  const dropdownHookSrc = readFileSync(
    path.join(rootDir, "hooks/query/useDashboardNotifications.ts"),
    "utf8",
  );
  assert.equal(dropdownHookSrc.includes("useLandlordWorkspace"), false);
  assert.match(dropdownHookSrc, /useLandlordNotifications/);
  assert.match(dropdownHookSrc, /useMarkLandlordNotificationRead/);
  assert.match(dropdownHookSrc, /useMarkAllLandlordNotificationsRead/);
});

test("Stage B: landlord ProfileTab and SecurityTab wire real endpoints with strict payload contracts", () => {
  const profileSrc = readFileSync(
    path.join(rootDir, "components/dashboard/landlord/settings/tabs/ProfileTab.tsx"),
    "utf8",
  );
  assert.equal(profileSrc.includes("useLandlordWorkspace"), false);
  assert.equal(profileSrc.includes("showPhone"), false);
  assert.equal(profileSrc.includes("showWhatsApp"), false);
  assert.equal(profileSrc.includes("showEmail"), false);
  assert.match(profileSrc, /useLandlordProfile/);
  assert.match(profileSrc, /useLandlordContactVisibility/);
  assert.match(profileSrc, /useUpdateLandlordProfile/);
  assert.match(profileSrc, /useUpdateLandlordContactVisibility/);
  assert.match(profileSrc, /readOnly disabled/);
  assert.match(profileSrc, /showPublicContact/);

  const securitySrc = readFileSync(
    path.join(rootDir, "components/dashboard/landlord/settings/tabs/SecurityTab.tsx"),
    "utf8",
  );
  assert.match(securitySrc, /useChangeLandlordPassword/);
  assert.match(securitySrc, /LANDLORD_PASSWORD_POLICY_REGEX/);
  assert.equal(securitySrc.includes("console.log"), false);

  const apiSrc = readFileSync(path.join(rootDir, "lib/api/landlord-account.api.ts"), "utf8");
  assert.match(apiSrc, /\/api\/landlord\/notifications/);
  assert.match(apiSrc, /\/api\/landlord\/me/);
  assert.match(apiSrc, /\/api\/landlord\/settings\/contact-visibility/);
  assert.match(apiSrc, /\/api\/landlord\/auth\/change-password/);
  assert.equal(apiSrc.includes("showPhone"), false);
});

test("Stage B: property edit form and agreements remove legacy mock-store precedence and add error states", () => {
  const formSrc = readFileSync(
    path.join(rootDir, "components/dashboard/landlord/properties/PropertyDetailsForm.tsx"),
    "utf8",
  );
  assert.equal(formSrc.includes("useLandlordProperties"), false);
  assert.match(formSrc, /SectionError/);

  const submitSrc = readFileSync(
    path.join(rootDir, "components/dashboard/landlord/properties/property-details-form/usePropertySubmit.ts"),
    "utf8",
  );
  assert.equal(submitSrc.includes("useLandlordProperties"), false);
  assert.equal(submitSrc.includes("saveProperty"), false);

  const agrListSrc = readFileSync(
    path.join(rootDir, "components/dashboard/landlord/agreements/AgreementListContainer.tsx"),
    "utf8",
  );
  assert.match(agrListSrc, /agreementsQuery\.isError/);
  assert.match(agrListSrc, /SectionError/);

  const detailPageSrc = readFileSync(
    path.join(rootDir, "app/(dashboard)/landlord/agreements/[id]/page.tsx"),
    "utf8",
  );
  const editPageSrc = readFileSync(
    path.join(rootDir, "app/(dashboard)/landlord/agreements/[id]/edit/page.tsx"),
    "utf8",
  );
  assert.equal(detailPageSrc.includes("mockAgreements"), false);
  assert.equal(editPageSrc.includes("mockAgreements"), false);

  const rowActionsSrc = readFileSync(
    path.join(rootDir, "components/dashboard/landlord/agreements/list/AgreementRowActions.tsx"),
    "utf8",
  );
  assert.equal(rowActionsSrc.includes("useLandlordWorkspace"), false);

  const selectTplSrc = readFileSync(
    path.join(rootDir, "components/dashboard/landlord/agreements/editor/SelectTemplateModal.tsx"),
    "utf8",
  );
  assert.match(selectTplSrc, /SAVED_AGREEMENT_TEMPLATES/);
});
