import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";

const rootDir = process.cwd();
const read = (rel) => readFileSync(path.join(rootDir, rel), "utf8");
const json = (locale, file) => JSON.parse(read(`messages/${locale}/${file}.json`));
test("profile partial-failure messages exist in EN and RW", () => {
  for (const locale of ["en", "rw"]) {
    const d = json(locale, "landlord");
    const profile = d.landlord?.settings?.profile ?? d.settings.profile;
    assert.ok(profile.partialVisibilityFailed);
    assert.ok(profile.partialProfileFailed);
  }
});

test("ProfileTab does not reset dirty forms and saves each part independently", () => {
  const tab = read("components/dashboard/landlord/settings/tabs/ProfileTab.tsx");
  assert.match(tab, /isDirty\) return/);
  const submit = read("components/dashboard/landlord/settings/tabs/profile-submit.ts");
  assert.match(submit, /Promise\.allSettled/);
  assert.match(submit, /resetField\("showPublicContact"/);
});
