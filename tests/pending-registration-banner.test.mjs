import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";

const rootDir = process.cwd();

test("EN and RW landlord.renters.pendingBanner keys are in 100% parity", () => {
  const en = JSON.parse(readFileSync(path.join(rootDir, "messages/en/landlord.json"), "utf8"));
  const rw = JSON.parse(readFileSync(path.join(rootDir, "messages/rw/landlord.json"), "utf8"));
  assert.ok(en.renters.pendingBanner && rw.renters.pendingBanner);
  assert.deepEqual(
    Object.keys(en.renters.pendingBanner).sort(),
    Object.keys(rw.renters.pendingBanner).sort(),
  );
  assert.deepEqual(
    Object.keys(en.renters.pendingBanner.statuses).sort(),
    Object.keys(rw.renters.pendingBanner.statuses).sort(),
  );
});

test("PendingRegistrationBanner handles landlord scope, confirmation before cancel, multiple pending items, and agreement status", () => {
  const banner = readFileSync(
    path.join(rootDir, "components/dashboard/landlord/PendingRegistrationBanner.tsx"),
    "utf8",
  );
  const row = readFileSync(
    path.join(rootDir, "components/dashboard/landlord/PendingRegistrationRow.tsx"),
    "utf8",
  );
  assert.match(banner, /pathname\.startsWith\("\/landlord"\)/);
  assert.match(banner, /if \(items\.length === 0\) return null/);
  assert.match(banner, /cancelRegistrationRequest\(requestId\)/);
  assert.match(banner, /extraCount > 0/);
  assert.match(banner, /setExpanded\(\(prev\) => !prev\)/);
  assert.match(banner, /hideExtra/);
  assert.match(banner, /bg-amber-50/);
  assert.match(row, /agreementChangesRequested/);
  assert.match(row, /agreementAwaitingRenter/);
  assert.match(row, /agreementConfirmed/);
  assert.match(row, /\/landlord\/agreements\//);
  assert.match(row, /\/landlord\/renters\/add\?requestId=/);
});

test("useLandlordTenancyOnboarding resumes exact RegistrationRequest from ?requestId=", () => {
  const hook = readFileSync(
    path.join(rootDir, "hooks/useLandlordTenancyOnboarding.ts"),
    "utf8",
  );
  assert.match(hook, /searchParams\.get\("requestId"\)/);
  assert.match(hook, /resumeRequestId/);
});

test("Dashboard layout mounts PendingRegistrationBanner below DashboardHeader", () => {
  const layout = readFileSync(path.join(rootDir, "app/(dashboard)/layout.tsx"), "utf8");
  assert.match(layout, /<DashboardHeader \/>\s*<PendingRegistrationBanner \/>/);
});
