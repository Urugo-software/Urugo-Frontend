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
const visibility = { showPublicContact: false };
const t = (key) => key;

function setup({ profileResult = "ok", visibilityResult = "ok" } = {}) {
  const calls = { profile: [], visibility: [] };
  const toasts = { success: [], error: [] };
  let saved = 0;
  toast.success = (m) => toasts.success.push(m);
  toast.error = (m) => toasts.error.push(m);

  const state = { profile: { ...profile }, visibility: { ...visibility } };
  const { control, setValue, resetField, register } = createFormControl({
    defaultValues: { name: profile.name, phoneNumber: profile.phoneNumber, showPublicContact: false },
  });
  // Mirrors ProfileTab, where every field is registered (resetField only acts on registered fields).
  for (const field of ["name", "phoneNumber", "showPublicContact"]) register(field);
  const outcome = { profile: profileResult, visibility: visibilityResult };

  const build = () =>
    createProfileSubmit({
      profile: state.profile,
      visibility: state.visibility,
      saveProfile: async (payload) => {
        calls.profile.push(payload);
        if (outcome.profile === "fail") {
          throw Object.assign(new Error("x"), { response: { data: { message: "profile api error" } } });
        }
        state.profile = { ...state.profile, ...payload };
        return state.profile;
      },
      saveVisibility: async (show) => {
        calls.visibility.push(show);
        if (outcome.visibility === "fail") throw new Error("visibility api error");
        state.visibility = { showPublicContact: show };
        return state.visibility;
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
  return { build, edit, values, dirty, calls, toasts, outcome, getSaved: () => saved };
}

const submitWith = (ctx, vals) => ctx.build()(vals);
const edited = { name: "New Name", phoneNumber: "0788000000", showPublicContact: true };

test("both updates succeed: saves each part, toasts success, calls onSave", async () => {
  const ctx = setup();
  ctx.edit(edited);
  await submitWith(ctx, edited);
  assert.deepEqual(ctx.calls.profile, [{ name: "New Name" }]);
  assert.deepEqual(ctx.calls.visibility, [true]);
  assert.deepEqual(ctx.toasts.success, ["toastSaved"]);
  assert.equal(ctx.getSaved(), 1);
  assert.deepEqual(ctx.dirty(), []);
});

test("profile succeeds, visibility fails: partial message, visibility stays dirty and unsaved edit is kept", async () => {
  const ctx = setup({ visibilityResult: "fail" });
  ctx.edit(edited);
  await submitWith(ctx, edited);
  assert.deepEqual(ctx.toasts.error, ["partialVisibilityFailed"]);
  assert.equal(ctx.toasts.success.length, 0);
  assert.equal(ctx.getSaved(), 0);
  assert.equal(ctx.values().showPublicContact, true);
  assert.deepEqual(ctx.dirty(), ["showPublicContact"]);
});

test("visibility succeeds, profile fails: partial message, profile fields stay dirty", async () => {
  const ctx = setup({ profileResult: "fail" });
  ctx.edit(edited);
  await submitWith(ctx, edited);
  assert.deepEqual(ctx.toasts.error, ["partialProfileFailed"]);
  assert.equal(ctx.getSaved(), 0);
  assert.equal(ctx.values().name, "New Name");
  assert.deepEqual(ctx.dirty(), ["name"]);
});

test("both fail: shows the API error and nothing becomes the new baseline", async () => {
  const ctx = setup({ profileResult: "fail", visibilityResult: "fail" });
  ctx.edit(edited);
  await submitWith(ctx, edited);
  assert.deepEqual(ctx.toasts.error, ["profile api error"]);
  assert.equal(ctx.getSaved(), 0);
  assert.deepEqual(ctx.dirty(), ["name", "showPublicContact"]);
});

test("a single failed attempt reports the API error instead of a partial message", async () => {
  const ctx = setup({ profileResult: "fail" });
  const onlyName = { ...edited, showPublicContact: false };
  ctx.edit(onlyName);
  await submitWith(ctx, onlyName);
  assert.deepEqual(ctx.toasts.error, ["profile api error"]);
  assert.equal(ctx.calls.visibility.length, 0);
});

test("retry after a partial failure resubmits only the failed update", async () => {
  const ctx = setup({ visibilityResult: "fail" });
  ctx.edit(edited);
  await submitWith(ctx, edited);
  assert.equal(ctx.calls.profile.length, 1);
  assert.equal(ctx.calls.visibility.length, 1);

  ctx.outcome.visibility = "ok";
  await submitWith(ctx, edited); // rebuilt with refreshed server data, like a re-render
  assert.equal(ctx.calls.profile.length, 1, "profile must not be resubmitted");
  assert.deepEqual(ctx.calls.visibility, [true, true]);
  assert.deepEqual(ctx.toasts.success, ["toastSaved"]);
  assert.equal(ctx.getSaved(), 1);
  assert.deepEqual(ctx.dirty(), []);
});

test("no changes: no API calls", async () => {
  const ctx = setup();
  await submitWith(ctx, { name: "Old Name", phoneNumber: "0788000000", showPublicContact: false });
  assert.equal(ctx.calls.profile.length + ctx.calls.visibility.length, 0);
});
