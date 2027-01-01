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
const { adminPropertyGalleryApi } = await import("../lib/api/admin-property-gallery.api.ts");
import {
  formatDistrictLabel,
  formatGalleryLocation,
  getPropertyPhotos,
  isExactFeaturedIdSet,
  reorderIds,
  validateGalleryReason,
} from "../components/dashboard/admin/property-gallery/gallery-helpers.ts";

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

test("adminPropertyGalleryApi calls expected endpoints, methods, params, payloads, and unwraps responses", async () => {
  const calls = [];
  const restore = installMockAdapter((config) => {
    calls.push({
      method: (config.method ?? "").toUpperCase(),
      url: config.url,
      params: config.params,
      data: typeof config.data === "string" ? JSON.parse(config.data) : config.data,
    });
    if (config.url === "/api/admin/property-gallery") {
      return {
        data: {
          data: {
            items: [
              {
                id: "prop-1",
                title: "Villa",
                propety_number: "UR-1",
                property_photos: ["https://cdn.example/1.jpg"],
                district: "GASABO",
                province: "Kigali",
                status: "AVAILABLE",
                moderationStatus: "ACTIVE",
                isActive: true,
                isFeatured: true,
                featuredOrder: 1,
                featuredAt: null,
                featuredUntil: null,
                landlord: { id: "u-1", name: "Alice" },
                eligibleToFeature: true,
              },
            ],
            pagination: { page: 1, limit: 24, total: 1, totalPages: 1 },
          },
        },
      };
    }
    if (config.url?.endsWith("/featured")) {
      return {
        data: { data: { id: "prop-1", isFeatured: false, featuredOrder: null } },
      };
    }
    if (config.url === "/api/admin/property-gallery/featured-order") {
      return {
        data: { data: { propertyIds: ["prop-2", "prop-1"] } },
      };
    }
    throw new Error(`Unexpected URL: ${config.url}`);
  });

  try {
    const res = await adminPropertyGalleryApi.list({
      search: "  Villa ",
      featured: "featured",
      district: "GASABO",
      page: 1,
      limit: 60,
    });
    assert.equal(res.items.length, 1);
    assert.equal(res.items[0].eligibleToFeature, true);

    await adminPropertyGalleryApi.setFeatured("prop/with space", {
      isFeatured: false,
      reason: "Removing old featured listing",
    });

    const reordered = await adminPropertyGalleryApi.reorderFeatured({
      propertyIds: ["prop-2", "prop-1"],
      reason: "Updated homepage ordering",
    });
    assert.deepEqual(reordered.propertyIds, ["prop-2", "prop-1"]);

    assert.deepEqual(
      calls.map((c) => `${c.method} ${c.url}`),
      [
        "GET /api/admin/property-gallery",
        "PATCH /api/admin/property-gallery/prop%2Fwith%20space/featured",
        "PUT /api/admin/property-gallery/featured-order",
      ],
    );
    assert.deepEqual(calls[0].params, {
      search: "Villa",
      featured: "featured",
      district: "GASABO",
      page: 1,
      limit: 60,
    });
    assert.deepEqual(calls[1].data, {
      isFeatured: false,
      reason: "Removing old featured listing",
    });
    assert.deepEqual(calls[2].data, {
      propertyIds: ["prop-2", "prop-1"],
      reason: "Updated homepage ordering",
    });
  } finally {
    restore();
  }
});

test("photo, location, and district formatting helpers handle missing values cleanly", () => {
  assert.deepEqual(getPropertyPhotos(null), []);
  assert.deepEqual(getPropertyPhotos(["", "  ", " https://a/1.jpg "]), [
    "https://a/1.jpg",
  ]);
  assert.equal(formatGalleryLocation({ district: "GASABO", province: "Kigali" }), "GASABO, Kigali");
  assert.equal(formatGalleryLocation({ district: "KICUKIRO", province: null }), "KICUKIRO");
  assert.equal(formatGalleryLocation({ district: null, province: null }), "—");
  assert.equal(formatDistrictLabel("NYARUGENGE"), "Nyarugenge");
});

test("audit reason validation requires at least 5 non-whitespace characters", () => {
  assert.equal(validateGalleryReason(""), false);
  assert.equal(validateGalleryReason("     "), false);
  assert.equal(validateGalleryReason("  1234 "), false);
  assert.equal(validateGalleryReason("  12345 "), true);
  assert.equal(validateGalleryReason("Featured for homepage"), true);
});

test("reorderIds and isExactFeaturedIdSet enforce exact unique featured set", () => {
  assert.deepEqual(reorderIds(["a", "b", "c"], 0, 2), ["b", "c", "a"]);
  assert.deepEqual(reorderIds(["a", "b", "c"], 2, 0), ["c", "a", "b"]);
  assert.equal(reorderIds(["a", "b"], 1, 1)[0], "a");

  assert.equal(isExactFeaturedIdSet(["b", "a"], ["a", "b"]), true);
  assert.equal(isExactFeaturedIdSet([], []), false);
  assert.equal(isExactFeaturedIdSet(["a", "a"], ["a", "b"]), false);
  assert.equal(isExactFeaturedIdSet(["a"], ["a", "b"]), false);
  assert.equal(isExactFeaturedIdSet(["a", "c"], ["a", "b"]), false);
});

test("gallery views and hooks use live backend APIs without local preview dependencies", () => {
  const viewSrc = readFileSync(
    new URL("../components/dashboard/admin/property-gallery/AdminPropertyGalleryView.tsx", import.meta.url),
    "utf8",
  );
  const stripSrc = readFileSync(
    new URL("../components/dashboard/admin/property-gallery/FeaturedOrderStrip.tsx", import.meta.url),
    "utf8",
  );
  const cardSrc = readFileSync(
    new URL("../components/dashboard/admin/property-gallery/PropertyGalleryCard.tsx", import.meta.url),
    "utf8",
  );
  const modalSrc = readFileSync(
    new URL("../components/dashboard/admin/property-gallery/PropertyGalleryDetailModal.tsx", import.meta.url),
    "utf8",
  );
  const hookSrc = readFileSync(
    new URL("../hooks/query/useAdminPropertyGallery.ts", import.meta.url),
    "utf8",
  );

  for (const src of [viewSrc, stripSrc, cardSrc, modalSrc]) {
    assert.doesNotMatch(src, /useAdminWorkspace|getPropertyGalleryPhotos|localPreviewBadge|localPreviewNotice/);
  }
  assert.match(hookSrc, /featured:\s*"featured",\s*limit:\s*60/);
  const invalidationMatches = hookSrc.match(/propertyGalleryKeys\.all/g) ?? [];
  assert.ok(invalidationMatches.length >= 2);
});
