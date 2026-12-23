import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";

const rootDir = process.cwd();

test("EN and RW common.avatar translation keys remain in 100% parity", () => {
  const en = JSON.parse(readFileSync(path.join(rootDir, "messages/en/common.json"), "utf8"));
  const rw = JSON.parse(readFileSync(path.join(rootDir, "messages/rw/common.json"), "utf8"));
  assert.ok(en.avatar && rw.avatar);
  assert.deepEqual(Object.keys(en.avatar).sort(), Object.keys(rw.avatar).sort());
});

test("ProfilePictureManager enforces JPEG/PNG/WebP allowlist, 2 MB limit, preview, progress, and remove flow", () => {
  const src = readFileSync(path.join(rootDir, "components/shared/ProfilePictureManager.tsx"), "utf8");
  assert.match(src, /image\/jpeg.*image\/png.*image\/webp/s);
  assert.match(src, /2 \* 1024 \* 1024/);
  assert.match(src, /URL\.createObjectURL/);
  assert.match(src, /URL\.revokeObjectURL/);
  assert.match(src, /role="progressbar"/);
  assert.match(src, /handleRemove/);
  assert.match(src, /disabled=\{isBusy\}/);
});

test("Landlord ProfileTab, Renter ProfileInfoForm, and DashboardProfileMenu reuse shared avatar components", () => {
  const landlord = readFileSync(path.join(rootDir, "components/dashboard/landlord/settings/tabs/ProfileTab.tsx"), "utf8");
  const renter = readFileSync(path.join(rootDir, "components/dashboard/renter/settings/ProfileInfoForm.tsx"), "utf8");
  const menu = readFileSync(path.join(rootDir, "components/dashboard/DashboardProfileMenu.tsx"), "utf8");
  const avatar = readFileSync(path.join(rootDir, "components/shared/UserAvatar.tsx"), "utf8");

  assert.match(landlord, /<ProfilePictureManager src=\{profile\.image\} name=\{profile\.name\}/);
  assert.match(renter, /<ProfilePictureManager src=\{profile\.image\} name=\{profile\.name\}/);
  assert.match(menu, /<UserAvatar src=\{src\} name=\{name\}/);
  assert.match(menu, /sessionUser\?\.image/);
  assert.match(avatar, /failedSrc !== src/);
});
