import assert from "node:assert/strict";
import { register } from "node:module";
import path from "node:path";
import { pathToFileURL } from "node:url";
import test from "node:test";
import toast from "react-hot-toast";
import { createFormControl } from "react-hook-form";

// Test-only alias resolution for "@/..." runtime imports (no new dependency).
const rootUrl = pathToFileURL(path.join(process.cwd(), "/")).href;
const hooksSrc = `
export async function resolve(specifier, context, nextResolve) {
  if (specifier.startsWith("@/")) {
    return nextResolve(${JSON.stringify(rootUrl)} + specifier.slice(2) + ".ts", context);
  }
  return nextResolve(specifier, context);
}`;
register(`data:text/javascript,${encodeURIComponent(hooksSrc)}`, import.meta.url);

const { createProfileSubmit } = await import(
  "../components/dashboard/landlord/settings/tabs/profile-submit.ts"
);

const profile = { name: "Old Name", phoneNumber: "0788000000", email: "a@b.rw" };
const t = (key) => key;

function setup({ profileResult = "ok" } = {}) {
  const calls = { profile: [] };
  const toasts = { success: [], error: [] };
  let saved = 0;
  toast.success = (m) => toasts.success.push(m);
  toast.error = (m) => toasts.error.push(m);

  const state = { profile: { ...profile } };
  const { control, setValue, resetField, register } = createFormControl({
    defaultValues: { name: profile.name, phoneNumber: profile.phoneNumber },
  });
  for (const field of ["name", "phoneNumber"]) register(field);

  const build = () =>
    createProfileSubmit({
      profile: state.profile,
      saveProfile: async (payload) => {
        calls.profile.push(payload);
        if (profileResult === "fail") {
          throw Object.assign(new Error("x"), { response: { data: { message: "profile api error" } } });
        }
        state.profile = { ...state.profile, ...payload };
        return state.profile;
      },
      resetField,
      t,
      onSave: () => { saved += 1; },
    });

  const edit = (values) => {
    for (const [k, v] of Object.entries(values)) setValue(k, v, { shouldDirty: true });
  };
  const values = () => control._formValues;
  const dirty = () => Object.keys(control._formState.dirtyFields ?? {}).sort();
  return { build, edit, values, dirty, calls, toasts, getSaved: () => saved };
}

test("saves changed profile details, resets baseline, toasts success, calls onSave", async () => {
  const ctx = setup();
  const edited = { name: "New Name", phoneNumber: "0788000000" };
  ctx.edit(edited);
  await ctx.build()(edited);
  assert.deepEqual(ctx.calls.profile, [{ name: "New Name" }]);
  assert.deepEqual(ctx.toasts.success, ["toastSaved"]);
  assert.equal(ctx.getSaved(), 1);
  assert.deepEqual(ctx.dirty(), []);
});

test("failed profile save shows API error and keeps edits dirty", async () => {
  const ctx = setup({ profileResult: "fail" });
  const edited = { name: "New Name", phoneNumber: "0788000000" };
  ctx.edit(edited);
  await ctx.build()(edited);
  assert.deepEqual(ctx.toasts.error, ["profile api error"]);
  assert.equal(ctx.getSaved(), 0);
  assert.equal(ctx.values().name, "New Name");
  assert.deepEqual(ctx.dirty(), ["name"]);
});

test("no changes: makes no API calls and reports saved", async () => {
  const ctx = setup();
  await ctx.build()({ name: "Old Name", phoneNumber: "0788000000" });
  assert.equal(ctx.calls.profile.length, 0);
  assert.deepEqual(ctx.toasts.success, ["toastSaved"]);
  assert.equal(ctx.getSaved(), 1);
});
