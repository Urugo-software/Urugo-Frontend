import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { filterAdminNavItemsByPermissions } from "../utils/admin-permissions.ts";

function flattenKeys(obj, prefix = "") {
  const keys = [];
  for (const [k, v] of Object.entries(obj)) {
    const full = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === "object" && !Array.isArray(v)) {
      keys.push(...flattenKeys(v, full));
    } else {
      keys.push(full);
    }
  }
  return keys.sort();
}

test("admin.rbac EN and RW translations have complete key parity", async () => {
  const en = JSON.parse(await readFile("messages/en/admin.json", "utf8"));
  const rw = JSON.parse(await readFile("messages/rw/admin.json", "utf8"));
  assert.ok(en.rbac, "EN admin.rbac must exist");
  assert.ok(rw.rbac, "RW admin.rbac must exist");
  assert.deepEqual(flattenKeys(en.rbac), flattenKeys(rw.rbac));
});

test("admin.rbac API client targets only /api/admin/rbac endpoints", async () => {
  const apiSrc = await readFile("lib/api/admin-rbac.api.ts", "utf8");
  assert.match(apiSrc, /\/api\/admin\/rbac\/permissions/);
  assert.match(apiSrc, /\/api\/admin\/rbac\/roles/);
  assert.match(apiSrc, /\/api\/admin\/rbac\/staff/);
  assert.doesNotMatch(apiSrc, /\/api\/landlord/);
});

test("AdminAccountsView uses live React Query hooks and no mock admin store", async () => {
  const src = await readFile("components/dashboard/admin/users/AdminAccountsView.tsx", "utf8");
  assert.match(src, /usePlatformRolesQuery/);
  assert.match(src, /usePlatformPermissionCatalogQuery/);
  assert.doesNotMatch(src, /useAdminWorkspace/);
});

test("filterAdminNavItemsByPermissions enforces view permissions and superAdminOnly", () => {
  const items = [
    { href: "/admin", requiredPermissions: ["reports.view"] },
    { href: "/admin/users", requiredPermissions: ["users.view"] },
    { href: "/admin/payments", requiredPermissions: ["payments.view"] },
    { href: "/admin/admin-management", superAdminOnly: true },
  ];

  // Unauthenticated sees nothing
  assert.deepEqual(filterAdminNavItemsByPermissions(items, null), []);

  // SUPER_ADMIN sees all items
  assert.equal(
    filterAdminNavItemsByPermissions(items, {
      role: "SUPER_ADMIN",
      roles: ["SUPER_ADMIN"],
      isSuperAdmin: true,
      permissions: [],
    }).length,
    4,
  );

  // DEVELOPER with zero permissions sees nothing
  assert.deepEqual(
    filterAdminNavItemsByPermissions(items, {
      role: "DEVELOPER",
      roles: ["DEVELOPER"],
      isSuperAdmin: false,
      permissions: [],
    }),
    [],
  );

  // Custom staff role sees only permitted items; never superAdminOnly; action perm does not grant page view
  const custom = filterAdminNavItemsByPermissions(items, {
    role: "RENTER",
    roles: ["RENTER"],
    isSuperAdmin: false,
    permissions: ["users.view", "payments.manage"],
  });
  assert.deepEqual(
    custom.map((i) => i.href),
    ["/admin/users"],
  );
});

test("Batch 2 UI buttons never use blue backgrounds or implicit default Button variant", async () => {
  const rbacDir = "components/dashboard/admin/rbac";
  const files = (await readdir(rbacDir))
    .filter((f) => f.endsWith(".tsx"))
    .map((f) => path.join(rbacDir, f));
  files.push("components/dashboard/admin/users/AdminAccountsView.tsx");
  files.push("components/dashboard/admin/shared/AdminQueryState.tsx");

  for (const file of files) {
    const src = await readFile(file, "utf8");
    const buttonTags = src.match(/<Button\b[\s\S]*?>/g) ?? [];
    for (const tag of buttonTags) {
      assert.match(tag, /variant="outline"/, `${file}: Button must specify variant="outline" to avoid inherited primary blue`);
      assert.doesNotMatch(tag, /\b(bg-brand|bg-blue-|bg-primary|hover:bg-brand|hover:bg-blue-|hover:bg-primary)/, `${file}: blue background class found on Button`);
    }
    const nativeButtons = src.match(/<button\b[\s\S]*?>/g) ?? [];
    for (const tag of nativeButtons) {
      assert.doesNotMatch(tag, /\b(bg-brand|bg-blue-|bg-primary|hover:bg-brand|hover:bg-blue-|hover:bg-primary)/, `${file}: blue background class found on button`);
    }
  }
});
