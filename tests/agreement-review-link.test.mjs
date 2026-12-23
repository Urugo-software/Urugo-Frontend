import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";

const rootDir = process.cwd();

test("AgreementReviewContainer survives React Strict Mode double-effect after scrubbing URL hash", () => {
  const src = readFileSync(
    path.join(rootDir, "components/platform/agreements/AgreementReviewContainer.tsx"),
    "utf8",
  );
  assert.match(src, /parseAgreementReviewFragment\(window\.location\.hash\)\s*\?\?\s*credentialsRef\.current/);
  assert.match(src, /window\.history\.replaceState\(null,\s*"",\s*window\.location\.pathname\)/);
  assert.match(src, /credentialsRef\.current = parsed/);
});

test("OnboardingAgreementStep and AgreementEditor remove duplicate template controls and repeated title", () => {
  const stepSrc = readFileSync(
    path.join(rootDir, "components/dashboard/landlord/renters/onboarding/OnboardingAgreementStep.tsx"),
    "utf8",
  );
  const editorSrc = readFileSync(
    path.join(rootDir, "components/dashboard/landlord/agreements/editor/AgreementEditor.tsx"),
    "utf8",
  );
  assert.equal(stepSrc.includes("editorTitle="), false);
  assert.equal(stepSrc.includes('t("risaNotice")'), false);
  assert.match(editorSrc, /onOpenTemplateModal=\{mode === "onboarding" \? undefined : \(\) => setIsTemplateModalOpen\(true\)\}/);
});
