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
const { adminPublicContentApi } = await import("../lib/api/admin-public-content.api.ts");
import {
  PUBLIC_CONTENT_LIMITS,
  normalizeFaqAudience,
  shouldSyncFormFromServer,
  validateAnnouncementRequiredField,
  validateAuditReason,
  validateBilingualFaqForm,
  validateSafeCtaHref,
  validateSupportEmail,
  validateSupportPhone,
} from "../components/dashboard/admin/public-content/validation.ts";

function installMockAdapter(handler) {
  const previous = api.defaults.adapter;
  api.defaults.adapter = async (config) => {
    const { status = 200, data = {} } = await handler(config);
    return {
      status,
      statusText: "OK",
      headers: {},
      config,
      data,
    };
  };
  return () => {
    api.defaults.adapter = previous;
  };
}

test("adminPublicContentApi calls expected endpoints, methods, payloads, and unwraps responses", async () => {
  const calls = [];
  const restore = installMockAdapter((config) => {
    calls.push({
      method: (config.method ?? "").toUpperCase(),
      url: config.url,
      params: config.params,
      data: typeof config.data === "string" ? JSON.parse(config.data) : config.data,
    });
    if (config.url === "/api/admin/public-content") {
      return {
        data: {
          data: {
            announcement: { enabled: false, title: "", message: "", ctaLabel: "", ctaHref: "" },
            supportContacts: { supportPhone: "+250788000000", supportEmail: "help@urugo.rw" },
          },
        },
      };
    }
    if (config.url === "/api/admin/public-content/announcement") {
      return { data: { data: JSON.parse(config.data) } };
    }
    if (config.url === "/api/admin/public-content/support-contacts") {
      return { data: { data: JSON.parse(config.data) } };
    }
    if (config.url?.startsWith("/api/admin/public-content/faqs")) {
      if (config.method === "delete") return { data: { message: "Deleted" } };
      if (config.method === "get") {
        return {
          data: {
            data: [{ id: "faq-1", audience: "ALL", question: "Q?", answer: "A.", displayOrder: 0, updatedAt: "2027-01-01T00:00:00.000Z" }],
          },
        };
      }
      return {
        status: config.method === "post" ? 201 : 200,
        data: {
          data: { id: "faq-2", audience: "LANDLORD", question: "Q2?", answer: "A2.", displayOrder: 1, updatedAt: "2027-01-01T00:00:00.000Z" },
        },
      };
    }
    throw new Error(`Unexpected URL: ${config.url}`);
  });

  try {
    const snapshot = await adminPublicContentApi.getContent();
    assert.equal(snapshot.supportContacts.supportEmail, "help@urugo.rw");

    await adminPublicContentApi.updateAnnouncement({
      enabled: true,
      title: "Notice",
      message: "Details",
      ctaLabel: "View",
      ctaHref: "/properties",
      reason: "Scheduled update",
    });

    await adminPublicContentApi.updateSupportContacts({
      supportPhone: "+250788111222",
      supportEmail: "support@urugo.rw",
      reason: "Updated support line",
    });

    const allFaqs = await adminPublicContentApi.listFaqs();
    assert.equal(allFaqs.length, 1);
    assert.equal(allFaqs[0].audience, "ALL");

    await adminPublicContentApi.listFaqs("LANDLORD");
    await adminPublicContentApi.createFaq({
      audience: "LANDLORD",
      isPublished: false,
      translations: {
        en: { question: "Q2?", answer: "A2." },
        rw: null,
      },
    });
    await adminPublicContentApi.updateFaq("faq/with space", { question: "Updated?" });
    await adminPublicContentApi.deleteFaq("faq/with space");

    assert.deepEqual(
      calls.map((c) => `${c.method} ${c.url}`),
      [
        "GET /api/admin/public-content",
        "PATCH /api/admin/public-content/announcement",
        "PATCH /api/admin/public-content/support-contacts",
        "GET /api/admin/public-content/faqs",
        "GET /api/admin/public-content/faqs",
        "POST /api/admin/public-content/faqs",
        "PATCH /api/admin/public-content/faqs/faq%2Fwith%20space",
        "DELETE /api/admin/public-content/faqs/faq%2Fwith%20space",
      ],
    );
    assert.equal(calls[3].params, undefined);
    assert.deepEqual(calls[4].params, { audience: "LANDLORD" });
    assert.equal(calls[1].data.reason, "Scheduled update");
    assert.equal(calls[2].data.reason, "Updated support line");
  } finally {
    restore();
  }
});

test("FAQ audience normalization maps only valid backend enums", () => {
  assert.equal(normalizeFaqAudience("ALL"), "ALL");
  assert.equal(normalizeFaqAudience("HOME_SEEKER"), "HOME_SEEKER");
  assert.equal(normalizeFaqAudience("LANDLORD"), "LANDLORD");
  assert.equal(normalizeFaqAudience("RENTER"), "RENTER");
  assert.equal(normalizeFaqAudience("Home Seeker"), null);
  assert.equal(normalizeFaqAudience("All"), null);
  assert.equal(normalizeFaqAudience(null), null);
});

test("audit reason validation requires at least 5 non-whitespace characters", () => {
  assert.equal(validateAuditReason(""), false);
  assert.equal(validateAuditReason("     "), false);
  assert.equal(validateAuditReason("  abc  "), false);
  assert.equal(validateAuditReason("1234"), false);
  assert.equal(validateAuditReason("  12345  "), true);
  assert.equal(validateAuditReason("Updated announcement"), true);
});

test("CTA URL validation matches backend security rules and 300-char limit", () => {
  assert.equal(validateSafeCtaHref(""), true);
  assert.equal(validateSafeCtaHref("   "), true);
  assert.equal(validateSafeCtaHref("/properties"), true);
  assert.equal(validateSafeCtaHref("/properties?district=Gasabo"), true);
  assert.equal(validateSafeCtaHref("https://urugo.rw/help"), true);

  assert.equal(validateSafeCtaHref("//evil.com"), false);
  assert.equal(validateSafeCtaHref("http://urugo.rw"), false);
  assert.equal(validateSafeCtaHref("javascript:alert(1)"), false);
  assert.equal(validateSafeCtaHref("data:text/html,<script>"), false);
  const urlWithCredentials = ["https://", "user", ":", "pass", "@", "urugo.rw"].join("");
  assert.equal(validateSafeCtaHref(urlWithCredentials), false);
  assert.equal(validateSafeCtaHref("/path\\with\\backslash"), false);
  assert.equal(validateSafeCtaHref("/path\nwith-newline"), false);
  assert.equal(validateSafeCtaHref("/path\u0000null"), false);
  assert.equal(validateSafeCtaHref(`/${"a".repeat(PUBLIC_CONTENT_LIMITS.ctaHref)}`), false);
});

test("disabled vs enabled announcement and contact validation match backend rules", () => {
  assert.equal(validateAnnouncementRequiredField(false, ""), true);
  assert.equal(validateAnnouncementRequiredField(false, "   "), true);
  assert.equal(validateAnnouncementRequiredField(true, ""), false);
  assert.equal(validateAnnouncementRequiredField(true, "   "), false);
  assert.equal(validateAnnouncementRequiredField(true, "Maintenance notice"), true);

  assert.equal(validateSupportPhone("+250 788 123 456"), true);
  assert.equal(validateSupportPhone("0788-123-456"), true);
  assert.equal(validateSupportPhone("12345"), false);
  assert.equal(validateSupportPhone("abc-def-ghij"), false);

  assert.equal(validateSupportEmail("help@urugo.rw"), true);
  assert.equal(validateSupportEmail("not-an-email"), false);
  assert.equal(validateSupportEmail(`${"a".repeat(195)}@urugo.rw`), false);
});

test("validateBilingualFaqForm enforces draft vs published translation rules", () => {
  const en = { enQuestion: "How?", enAnswer: "Click here.", rwQuestion: "", rwAnswer: "" };
  const rw = { enQuestion: "", enAnswer: "", rwQuestion: "Bite?", rwAnswer: "Kanda hano." };
  const both = { enQuestion: "How?", enAnswer: "Click here.", rwQuestion: "Bite?", rwAnswer: "Kanda hano." };

  // Draft allows single complete language
  assert.equal(validateBilingualFaqForm({ isPublished: false, ...en }).valid, true);
  assert.equal(validateBilingualFaqForm({ isPublished: false, ...rw }).valid, true);
  assert.equal(validateBilingualFaqForm({ isPublished: false, enQuestion: "", enAnswer: "", rwQuestion: "", rwAnswer: "" }).valid, false);

  // Partial within a single language fails
  assert.equal(validateBilingualFaqForm({ isPublished: false, enQuestion: "Only Q", enAnswer: "", rwQuestion: "", rwAnswer: "" }).valid, false);

  // Publishing requires both EN and RW complete
  assert.equal(validateBilingualFaqForm({ isPublished: true, ...both }).valid, true);
  const missRw = validateBilingualFaqForm({ isPublished: true, ...en });
  assert.equal(missRw.valid, false);
  assert.equal(missRw.tab, "rw");
  const missEn = validateBilingualFaqForm({ isPublished: true, ...rw });
  assert.equal(missEn.valid, false);
  assert.equal(missEn.tab, "en");
});

test("dirty-form protection helper and React Query FAQ invalidation cover all audiences", () => {
  assert.equal(shouldSyncFormFromServer(false), true);
  assert.equal(shouldSyncFormFromServer(true), false);

  const hookSrc = readFileSync(
    new URL("../hooks/query/useAdminPublicContent.ts", import.meta.url),
    "utf8",
  );
  assert.match(hookSrc, /faqsAll:\s*\(\)\s*=>\s*\[\.\.\.publicContentKeys\.all,\s*"faqs"\]/);
  const invalidationMatches = hookSrc.match(/publicContentKeys\.faqsAll\(\)/g) ?? [];
  assert.equal(invalidationMatches.length, 3, "All 3 FAQ mutations should invalidate faqsAll() prefix");

  const viewSrc = readFileSync(
    new URL("../components/dashboard/admin/public-content/AdminPublicContentView.tsx", import.meta.url),
    "utf8",
  );
  const announcementSrc = readFileSync(
    new URL("../components/dashboard/admin/public-content/PublicAnnouncementSection.tsx", import.meta.url),
    "utf8",
  );
  const contactsSrc = readFileSync(
    new URL("../components/dashboard/admin/public-content/SupportContactsSection.tsx", import.meta.url),
    "utf8",
  );

  assert.doesNotMatch(viewSrc, /useAdminWorkspace|localStorage|localWorkspaceBadge|localWorkspaceNotice|axios\.isAxiosError/);
  assert.match(viewSrc, /faqModalError[\s\S]*role="alert"/);
  assert.match(announcementSrc, /shouldSyncFormFromServer\(isDirtyRef\.current\)/);
  assert.match(contactsSrc, /shouldSyncFormFromServer\(isDirtyRef\.current\)/);
  assert.match(announcementSrc, /const ok = await onSave\(payload\);\s*if \(ok\)/);
  assert.match(contactsSrc, /const ok = await onSave\(payload\);\s*if \(ok\)/);
});
