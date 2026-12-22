import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";

const rootDir = process.cwd();
const read = (rel) => readFileSync(path.join(rootDir, rel), "utf8");
const json = (locale, file) => JSON.parse(read(`messages/${locale}/${file}.json`));

test("ProfileTab removes public contact visibility setting while preserving dirty-form protection", () => {
  const tab = read("components/dashboard/landlord/settings/tabs/ProfileTab.tsx");
  assert.match(tab, /isDirty\) return/);
  assert.equal(tab.includes("showPublicContact"), false);
  assert.equal(tab.includes("useLandlordContactVisibility"), false);
  assert.equal(tab.includes("useUpdateLandlordContactVisibility"), false);

  const submit = read("components/dashboard/landlord/settings/tabs/profile-submit.ts");
  assert.equal(submit.includes("showPublicContact"), false);
  assert.equal(submit.includes("saveVisibility"), false);
  assert.match(submit, /resetField\("name"/);
  assert.match(submit, /resetField\("phoneNumber"/);

  for (const locale of ["en", "rw"]) {
    const d = json(locale, "landlord");
    const profile = d.landlord?.settings?.profile ?? d.settings.profile;
    assert.equal(profile.showPublicContactTitle, undefined);
    assert.equal(profile.showPublicContactDesc, undefined);
    assert.equal(profile.visibilityLegend, undefined);
    assert.equal(profile.partialVisibilityFailed, undefined);
    assert.equal(profile.partialProfileFailed, undefined);
    assert.ok(profile.toastSaved);
  }
});
