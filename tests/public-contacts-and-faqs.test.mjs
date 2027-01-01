import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import path from "node:path";
import test from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith("@/")) {
      const candidate = path.join(repoRoot, specifier.slice(2));
      const withExt = path.extname(candidate) ? candidate : `${candidate}.ts`;
      return nextResolve(pathToFileURL(withExt).href, context);
    }
    return nextResolve(specifier, context);
  },
});

const { default: api } = await import("../lib/axios.ts");
const {
  publicContentApi,
  formatSupportPhoneHref,
  formatSupportEmailHref,
} = await import("../lib/api/public-content.api.ts");

test("formatSupportPhoneHref and formatSupportEmailHref validate safely and avoid broken links", () => {
  assert.equal(formatSupportPhoneHref("+250 788 123 456"), "tel:+250788123456");
  assert.equal(formatSupportPhoneHref("0788-123-456"), "tel:0788123456");
  assert.equal(formatSupportPhoneHref(""), null);
  assert.equal(formatSupportPhoneHref("   "), null);
  assert.equal(formatSupportPhoneHref("abc"), null);
  assert.equal(formatSupportPhoneHref("javascript:alert(1)"), null);
  assert.equal(formatSupportPhoneHref(null), null);

  assert.equal(formatSupportEmailHref("help@urugo.rw"), "mailto:help@urugo.rw");
  assert.equal(formatSupportEmailHref("  support@urugo.rw  "), "mailto:support@urugo.rw");
  assert.equal(formatSupportEmailHref(""), null);
  assert.equal(formatSupportEmailHref("not-an-email"), null);
  assert.equal(formatSupportEmailHref(undefined), null);
});

test("publicContentApi.getFaqs calls GET /api/public/faqs with optional audience filter", async () => {
  const previous = api.defaults.adapter;
  const calls = [];
  api.defaults.adapter = async (config) => {
    calls.push({
      method: (config.method ?? "").toUpperCase(),
      url: config.url,
      params: config.params,
    });
    return {
      status: 200,
      statusText: "OK",
      headers: {},
      config,
      data: {
        data: [
          {
            id: "faq-1",
            audience: "ALL",
            question: "How does Urugo work?",
            answer: "Create an account and explore verified homes.",
            displayOrder: 0,
            updatedAt: "2027-01-01T00:00:00.000Z",
          },
        ],
      },
    };
  };

  try {
    const all = await publicContentApi.getFaqs(undefined, "en");
    assert.equal(all.length, 1);
    const filtered = await publicContentApi.getFaqs("LANDLORD", "rw");
    assert.equal(filtered[0].audience, "ALL");

    assert.deepEqual(calls, [
      { method: "GET", url: "/api/public/faqs", params: { locale: "en" } },
      { method: "GET", url: "/api/public/faqs", params: { locale: "rw", audience: "LANDLORD" } },
    ]);
  } finally {
    api.defaults.adapter = previous;
  }
});

test("public support contacts and How It Works FAQ follow single-source-of-truth and placement rules", () => {
  const footerSrc = readFileSync(
    new URL("../components/platform/home/FooterSection.tsx", import.meta.url),
    "utf8",
  );
  const legalLayoutSrc = readFileSync(
    new URL("../components/platform/legal/LegalDocumentLayout.tsx", import.meta.url),
    "utf8",
  );
  const legalContactSrc = readFileSync(
    new URL("../components/platform/legal/LegalSupportContact.tsx", import.meta.url),
    "utf8",
  );
  const footerDataSrc = readFileSync(
    new URL("../data/footer-data.ts", import.meta.url),
    "utf8",
  );
  const tabsSrc = readFileSync(
    new URL("../components/platform/how-it-works/HowItWorksTabs.tsx", import.meta.url),
    "utf8",
  );
  const faqSrc = readFileSync(
    new URL("../components/platform/how-it-works/HowItWorksFaqSection.tsx", import.meta.url),
    "utf8",
  );
  const homePageSrc = readFileSync(
    new URL("../app/(platform)/page.tsx", import.meta.url),
    "utf8",
  );

  // No hardcoded support contacts remain in Footer, LegalLayout, or footer-data
  assert.doesNotMatch(footerSrc, /contactInfo|info@urugo\.rw|788 123 456/);
  assert.doesNotMatch(legalLayoutSrc, /info@urugo\.rw|mailto:/);
  assert.doesNotMatch(footerDataSrc, /contactInfo|info@urugo\.rw|788 123 456/);
  assert.match(footerSrc, /usePublicContent\(\)/);
  assert.match(legalContactSrc, /usePublicContent\(\)/);

  // FAQ placed immediately below RoleBannerCTA on How It Works, not on landing page
  assert.match(tabsSrc, /<RoleBannerCTA[\s\S]*<HowItWorksFaqSection/);
  assert.doesNotMatch(homePageSrc, /HowItWorksFaqSection|usePublicFaqs/);
  assert.match(faqSrc, /MAX_VISIBLE_FAQS = 5/);
  assert.match(faqSrc, /data\.slice\(0, MAX_VISIBLE_FAQS\)/);
  assert.match(faqSrc, /aria-expanded=\{isOpen\}/);
  assert.match(faqSrc, /return null/);
});
