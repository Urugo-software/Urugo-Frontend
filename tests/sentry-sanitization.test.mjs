import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

// Ensure Sentry never initializes during unit tests.
process.env.NEXT_PUBLIC_SENTRY_DSN = "";

const modules = [];

before(async () => {
  const serverMod = await import("../sentry.server.config.ts");
  const clientMod = await import("../instrumentation-client.ts");
  modules.push(["sentry.server.config.ts", serverMod]);
  modules.push(["instrumentation-client.ts", clientMod]);
});

describe("Sentry frontend privacy sanitization", () => {
  it("redacts sensitive query parameters and preserves safe parameters", () => {
    const cases = [
      ["https://urugo.dev/reset?token=abc123&page=2", "https://urugo.dev/reset?token=[REDACTED]&page=2"],
      ["https://urugo.dev/cb?access_token=at1&refresh_token=rt1", "https://urugo.dev/cb?access_token=[REDACTED]&refresh_token=[REDACTED]"],
      ["https://urugo.dev/cb?api_key=k1&apikey=k2&API-KEY=k3", "https://urugo.dev/cb?api_key=[REDACTED]&apikey=[REDACTED]&API-KEY=[REDACTED]"],
      ["https://urugo.dev/cb?key=v1&secret=v2&client_secret=v3", "https://urugo.dev/cb?key=[REDACTED]&secret=[REDACTED]&client_secret=[REDACTED]"],
      ["https://urugo.dev/cb?password=p1&auth=a1&code=c1", "https://urugo.dev/cb?password=[REDACTED]&auth=[REDACTED]&code=[REDACTED]"],
      ["https://urugo.dev/cb?session=s1&session_id=s2&jwt=j1", "https://urugo.dev/cb?session=[REDACTED]&session_id=[REDACTED]&jwt=[REDACTED]"],
      ["https://urugo.dev/cb?email=user@example.com&phone=+250788123456", "https://urugo.dev/cb?email=[REDACTED]&phone=[REDACTED]"],
      ["https://urugo.dev/cb?signature=sig1&sig=sig2", "https://urugo.dev/cb?signature=[REDACTED]&sig=[REDACTED]"],
      ["https://urugo.dev/properties?page=2&keywords=house", "https://urugo.dev/properties?page=2&keywords=house"],
    ];

    for (const [name, mod] of modules) {
      for (const [input, expected] of cases) {
        assert.equal(mod.scrubText(input), expected, `${name} failed for: ${input}`);
      }
    }
  });

  it("redacts valid phone numbers without redacting timestamps or numeric IDs", () => {
    const phones = ["+250 788 123 456", "+250788123456", "+1 (555) 234-5678", "(555) 234-5678", "0788123456", "078 812 3456", "555-234-5678"];
    const nonPhones = ["1735641600", "1735641600000", "9876543210123456", "2026-12-31", "2026-12-31 14:17:03", "20261231141703", "1234567890"];

    for (const [name, mod] of modules) {
      for (const phone of phones) {
        assert.equal(mod.scrubText(`Call ${phone}`), "Call [REDACTED_PHONE]", `${name} missed phone: ${phone}`);
      }
      for (const value of nonPhones) {
        assert.equal(mod.scrubText(`ref=${value}`), `ref=${value}`, `${name} over-redacted: ${value}`);
      }
    }
  });

  it("redacts percent-encoded emails and sensitive nested query parameters safely", () => {
    const cases = [
      ["/users/user%40example.com/profile", "/users/[REDACTED_EMAIL]/profile"],
      ["/users/user%2edoe%40example%2ecom/profile", "/users/[REDACTED_EMAIL]/profile"],
      ["/users/USER%2EDOE%40EXAMPLE%2ECOM/profile", "/users/[REDACTED_EMAIL]/profile"],
      [
        "https://urugo.dev/go?next=https%3A%2F%2Fexample.com%2Fcallback%3Ftoken%3Dsecret123&page=1",
        "https://urugo.dev/go?next=https%3A%2F%2Fexample.com%2Fcallback%3Ftoken%3D[REDACTED]&page=1",
      ],
      [
        "https://urugo.dev/go?next=https%3a%2f%2fexample.com%2fcb%3faccess_token%3dat1%26client_secret%3dcs1%26email%3da%2540b.com%26tab%3dinfo",
        "https://urugo.dev/go?next=https%3a%2f%2fexample.com%2fcb%3faccess_token%3d[REDACTED]%26client_secret%3d[REDACTED]%26email%3d[REDACTED]%26tab%3dinfo",
      ],
      [
        "https://urugo.dev/go?next=https%3A%2F%2Fexample.com%2Flist%3Fpage%3D2%26keywords%3Dhouse",
        "https://urugo.dev/go?next=https%3A%2F%2Fexample.com%2Flist%3Fpage%3D2%26keywords%3Dhouse",
      ],
      ["/search?q=%E0%A4%A&next=http%ZZ%2G%3Fbad", "/search?q=%E0%A4%A&next=http%ZZ%2G%3Fbad"],
    ];

    for (const [name, mod] of modules) {
      for (const [input, expected] of cases) {
        assert.equal(mod.scrubText(input), expected, `${name} failed for: ${input}`);
      }
    }
  });

  it("recursively sanitizes nested data, handles circular references, and scrubs request.url", () => {
    for (const [name, mod] of modules) {
      const circular = { ok: true };
      circular.self = circular;

      const syntheticDbUrl = ["postgres", "://", "u", ":", "p", "@host/db"].join("");
      const origEvent = {
        message: `Err user@example.com ${syntheticDbUrl}`,
        user: { email: "user@example.com" },
        extra: { token: "drop" },
        request: {
          url: "https://urugo.dev/verify?code=123456&tab=info",
          headers: { cookie: "a=b" },
          cookies: { a: "b" },
          data: { password: "secret" },
          query_string: "code=123456",
        },
        breadcrumbs: [
          {
            message: "POST /login?password=secret",
            data: { nested: { api_key: "drop", list: ["0788123456", { keep: "yes" }] }, circular },
          },
        ],
        contexts: {
          app: { nested: { bearer: "Bearer abc.def.ghi", safe: "ok" } },
          token: { value: "drop" },
        },
      };

      const clean = mod.sanitizeEvent(origEvent);
      assert.equal(clean.user, undefined, name);
      assert.equal(clean.extra, undefined, name);
      assert.equal(clean.request.headers, undefined, name);
      assert.equal(clean.request.cookies, undefined, name);
      assert.equal(clean.request.data, undefined, name);
      assert.equal(clean.request.query_string, undefined, name);
      assert.equal(clean.request.url, "https://urugo.dev/verify?code=[REDACTED]&tab=info", name);
      assert.equal(clean.message, "Err [REDACTED_EMAIL] [REDACTED_DB_URL]", name);
      assert.equal(clean.breadcrumbs[0].message, "POST /login?password=[REDACTED]", name);
      assert.deepEqual(clean.breadcrumbs[0].data.nested, { list: ["[REDACTED_PHONE]", { keep: "yes" }] }, name);
      assert.equal(clean.breadcrumbs[0].data.circular.self, "[CIRCULAR]", name);
      assert.equal(clean.contexts.token, undefined, name);
      assert.deepEqual(clean.contexts.app.nested, { bearer: "Bearer [REDACTED]", safe: "ok" }, name);
    }
  });
});
