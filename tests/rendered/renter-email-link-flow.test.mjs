import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import test from "node:test";
import { Window } from "happy-dom";

const requestId = "request_123456";
const firstCapability = "A".repeat(43);
const refreshedCapability = "B".repeat(43);
const messages = {
  en: JSON.parse(readFileSync("messages/en/auth.json", "utf8")),
  rw: JSON.parse(readFileSync("messages/rw/auth.json", "utf8")),
};
const landlordMessages = {
  en: JSON.parse(readFileSync("messages/en/landlord.json", "utf8")),
  rw: JSON.parse(readFileSync("messages/rw/landlord.json", "utf8")),
};
const require = createRequire(import.meta.url);

async function mountInvitation({ accountMode = "EXISTING_ACCOUNT", contextStatus = "PENDING_CONSENT", registrationMethod = "INVITATION", manualRegistration = false, deferredConfirm, locale = "en" } = {}) {
  const dom = new Window({ url: `http://localhost/auth/renter/activate#requestId=${requestId}&capability=${firstCapability}` });
  dom.requestIdleCallback = (callback) => { queueMicrotask(() => callback({ didTimeout: false, timeRemaining: () => 50 })); return 1; };
  dom.cancelIdleCallback = () => {};
  dom.IntersectionObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
  const originalGlobals = new Map(["window", "self", "document", "HTMLElement", "Node", "Event", "MouseEvent", "navigator", "IntersectionObserver"]
    .map((key) => [key, Object.getOwnPropertyDescriptor(globalThis, key)]));
  for (const key of ["window", "self", "document", "HTMLElement", "Node", "Event", "MouseEvent", "navigator"]) {
    Object.defineProperty(globalThis, key, { configurable: true, value: key === "window" ? dom : dom[key] });
  }
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;

  const React = require("react");
  const { act } = React;
  const { createRoot } = require("react-dom/client");
  const { IntlProvider } = require("use-intl");
  const { QueryClient, QueryClientProvider } = require("@tanstack/react-query");
  const api = require("../../lib/axios.ts").default;
  api.defaults.timeout = 1000;
  const { AxiosError } = await import("axios");
  const { RenterInvitationActivation } = await import("@/components/platform/auth/invitation/RenterInvitationActivation");
  const { RenterInvitationFormFields } = await import("@/components/dashboard/landlord/renters/invitation/RenterInvitationFormFields");
  const { RenterInvitationFeedback } = await import("@/components/dashboard/landlord/renters/invitation/RenterInvitationFeedback");
  const { useRenterRegistrationStep } = await import("@/hooks/useRenterRegistrationStep");
  const calls = [];
  api.defaults.adapter = async (config) => {
    const call = { url: config.url, method: config.method, data: config.data ? JSON.parse(config.data) : undefined,
      capability: config.headers.get("x-capability-token"),
      idempotencyKey: config.headers.get("Idempotency-Key") };
    calls.push(call);
    let data;
    let status = 200;
    if (config.url.endsWith("/api/landlord/renters/identify")) {
      data = { success: true, message: "No existing account found", data: { accountFound: false } };
    } else if (config.url.endsWith("/api/landlord/renters/manual")) {
      data = { success: true, data: { requestId, outcome: "CREATED", replayed: false,
        associationStatus: "PENDING_CONSENT", accountStatus: "PENDING_ACTIVATION", emailStatus: "QUEUED" } };
    } else if (config.url.endsWith("/invitation-context")) {
      if (contextStatus !== "PENDING_CONSENT") {
        status = contextStatus;
        throw new AxiosError("mock", "ERR_BAD_REQUEST", config, undefined, { status, data: { success: false, message: "unavailable" }, headers: {}, config });
      }
      data = { success: true, data: { requestId, status: "PENDING_CONSENT", accountMode,
        registrationMethod, landlordName: "A landlord",
        applicant: { name: "Jordan Renter", email: "jordan@example.com" },
        ...(accountMode === "NEW_ACCOUNT" && manualRegistration ? { maskedNationalId: "************3456" } : {}),
        requiresAuthentication: false } };
    } else if (config.url.endsWith("/confirm")) {
      if (deferredConfirm) await deferredConfirm.promise;
      data = { success: true, message: "Confirmed" };
    } else if (config.url.endsWith("/participants/RENTER/resend")) {
      data = { success: true, message: "Sent" };
    } else {
      throw new Error(`Unexpected API request: ${config.method} ${config.url}`);
    }
    return { data, status, statusText: "OK", headers: {}, config, request: {} };
  };

  const host = dom.document.createElement("div");
  dom.document.body.append(host);
  const root = createRoot(host, { onUncaughtError: console.error, onRecoverableError: console.error });
  const queryClient = new QueryClient({ defaultOptions: { mutations: { retry: false, gcTime: 2_000 }, queries: { retry: false, gcTime: 0 } } });
  function ManualRegistrationHarness() {
    const [startedRequestId, setStartedRequestId] = React.useState("");
    const [emailLinkOpened, setEmailLinkOpened] = React.useState(false);
    const state = useRenterRegistrationStep(setStartedRequestId);
    if (emailLinkOpened) return React.createElement(RenterInvitationActivation);
    return React.createElement(React.Fragment, null,
      React.createElement("button", {
        type: "button",
        "aria-pressed": state.method === "manual",
        onClick: () => state.handleMethodChange("manual"),
      }, "Manual registration"),
      React.createElement("form", {
        onSubmit: (event) => void state.form.handleSubmit(state.onSubmit)(event),
      },
        React.createElement(RenterInvitationFormFields, {
          register: state.form.register,
          errors: state.form.formState.errors,
          disabled: state.isSubmitting,
          showRegistrationDetails: state.detailsVisible,
        }),
        React.createElement("button", { type: "submit", disabled: state.isSubmitting }, "Register renter manually"),
      ),
      state.result && React.createElement("div", { role: "status" },
        React.createElement(RenterInvitationFeedback, {
          result: state.result,
          error: state.submissionError,
          onReset() {},
        }),
      ),
      startedRequestId && React.createElement("button", {
        type: "button",
        onClick() {
          dom.window.history.replaceState(null, "", `/auth/renter/activate#requestId=${startedRequestId}&capability=${firstCapability}`);
          setEmailLinkOpened(true);
        },
      }, "Open emailed registration link"),
    );
  }
  const renderedContent = manualRegistration
    ? React.createElement(ManualRegistrationHarness)
    : React.createElement(RenterInvitationActivation);
  const render = async () => act(async () => {
    root.render(React.createElement(QueryClientProvider, { client: queryClient },
      React.createElement(IntlProvider, { locale, messages: { auth: messages[locale], landlord: landlordMessages[locale] } },
        renderedContent)));
  });
  await render();
  await waitFor(() => host.querySelector("form") || host.querySelector('[role="alert"]'));
  return {
    dom, host, root, queryClient, calls, render,
    async restart(href) {
      await act(async () => root.render(null));
      if (href) dom.window.history.replaceState(null, "", href);
      await render();
    },
    async dispose() {
      await act(async () => root.unmount());
      queryClient.clear();
      await dom.happyDOM.abort();
      await dom.happyDOM.close();
      for (const [key, descriptor] of originalGlobals) {
        if (descriptor) Object.defineProperty(globalThis, key, descriptor);
        else delete globalThis[key];
      }
      delete globalThis.IS_REACT_ACT_ENVIRONMENT;
    },
  };
}

async function waitFor(predicate) {
  for (let attempt = 0; attempt < 40; attempt += 1) {
    if (predicate()) return;
    await require("react").act(async () => new Promise((resolve) => setTimeout(resolve, 5)));
  }
  assert.fail("Timed out waiting for rendered UI state");
}

async function setInput(input, value) {
  const setter = Object.getOwnPropertyDescriptor(input.constructor.prototype, "value").set;
  await require("react").act(async () => {
    setter.call(input, value);
    input.dispatchEvent(new input.ownerDocument.defaultView.Event("input", { bubbles: true }));
    input.dispatchEvent(new input.ownerDocument.defaultView.Event("change", { bubbles: true }));
  });
}

async function confirmForm(host) {
  const form = host.querySelector("form");
  await require("react").act(async () => {
    form.dispatchEvent(new form.ownerDocument.defaultView.Event("submit", { bubbles: true, cancelable: true }));
  });
}

async function agree(host) {
  const checkbox = host.querySelector('input[type="checkbox"]');
  await require("react").act(async () => checkbox.click());
}

async function assertCapabilityNotRetained(queryClient, capability) {
  await waitFor(() => queryClient.getMutationCache().getAll().every((mutation) =>
    !JSON.stringify(mutation.state.variables ?? {}).includes(capability),
  ));
}

test("existing renter reviews the link, then explicitly confirms with capability and no password or OTP", async () => {
  const app = await mountInvitation();
  try {
    assert.match(app.host.textContent, /Jordan Renter/);
    assert.equal(app.dom.location.hash, "");
    assert.equal(app.calls.filter((call) => call.url.endsWith("/confirm")).length, 0);
    assert.equal(app.calls[0].capability, firstCapability);
    assert.equal(app.host.querySelectorAll('input[type="password"]').length, 0);
    assert.equal(app.host.querySelectorAll('input[inputmode="numeric"]').length, 0);
    await agree(app.host);
    await confirmForm(app.host);
    await waitFor(() => app.host.textContent.includes("Consent confirmed"));
    const confirmation = app.calls.find((call) => call.url.endsWith("/confirm"));
    assert.equal(confirmation.capability, firstCapability);
    assert.deepEqual(confirmation.data, { confirmed: true });
    await assertCapabilityNotRetained(app.queryClient, firstCapability);
  }
  finally { await app.dispose(); }
});

test("failed confirmation keeps retry state; a successful retry clears its capability from mutation cache", async () => {
  const app = await mountInvitation();
  try {
    const api = require("../../lib/axios.ts").default;
    const baseAdapter = api.defaults.adapter;
    const attempts = [];
    api.defaults.adapter = async (config) => {
      if (config.url.endsWith("/confirm")) {
        attempts.push(config.headers.get("x-capability-token"));
        if (attempts.length === 1) {
          const response = { status: 409, data: { success: false, code: "IDENTITY_CONFLICT", message: "Conflict" }, headers: {}, config };
          const { AxiosError } = await import("axios");
          throw new AxiosError("conflict", "ERR_BAD_REQUEST", config, undefined, response);
        }
      }
      return baseAdapter(config);
    };
    await agree(app.host);
    await confirmForm(app.host);
    await waitFor(() => app.host.textContent.includes("identity details do not match the invitation"));
    assert.ok(app.queryClient.getMutationCache().getAll().some((mutation) =>
      mutation.state.variables?.capabilityToken === firstCapability,
    ), "failed confirmation retains its retry inputs while the component is active");

    await confirmForm(app.host);
    await waitFor(() => app.host.textContent.includes("Consent confirmed"));
    assert.deepEqual(attempts, [firstCapability, firstCapability]);
    await assertCapabilityNotRetained(app.queryClient, firstCapability);
  } finally { await app.dispose(); }
});

test("new renter provides required details; national ID is trimmed to the backend 16-digit contract", async () => {
  const app = await mountInvitation({ accountMode: "NEW_ACCOUNT" });
  try {
    const inputs = app.host.querySelectorAll("form input");
    assert.equal(inputs.length, 7);
    for (const [index, value] of ["Jordan Renter", "jordan@example.com", "+250788123456", " 1234567890123456 ", "Password123!", "Password123!"].entries()) {
      if (index !== 1) await setInput(inputs[index], value);
    }
    await agree(app.host);
    await confirmForm(app.host);
    await waitFor(() => app.host.textContent.includes("Your renter account has been created"));
    const confirmation = app.calls.find((call) => call.url.endsWith("/confirm"));
    assert.equal(confirmation.data.identity.nationalId, "1234567890123456");
    assert.equal(confirmation.data.identity.email, "jordan@example.com");
    assert.equal(confirmation.data.password, "Password123!");
  } finally { await app.dispose(); }
});

test("Manual registration accepts PENDING_CONSENT and reaches explicit email-link confirmation", async () => {
  const app = await mountInvitation({
    accountMode: "NEW_ACCOUNT",
    registrationMethod: "MANUAL",
    manualRegistration: true,
  });
  try {
    const manualMethod = [...app.host.querySelectorAll('button[aria-pressed]')]
      .find((button) => /Manual registration/.test(button.textContent));
    assert.ok(manualMethod, "manual registration option is rendered");
    await require("react").act(async () => manualMethod.click());
    assert.equal(manualMethod.getAttribute("aria-pressed"), "true");

    const values = ["Jordan Renter", "jordan@example.com", "+250788123456", "1234567890123456"];
    assert.equal(app.host.querySelector("#renter-invitation-email"), null, "email stays hidden before ID lookup");
    assert.equal(app.host.querySelector("#renter-invitation-name"), null, "name is not rendered before ID lookup");
    assert.equal(app.host.querySelector("#renter-invitation-phone"), null, "phone is not rendered before ID lookup");
    await setInput(app.host.querySelector("#renter-invitation-national-id"), values[3]);
    const manualSubmit = [...app.host.querySelectorAll('form button[type="submit"]')]
      .find((button) => /Register renter manually/.test(button.textContent));
    assert.ok(manualSubmit, "manual registration submit action is rendered");
    await require("react").act(async () => manualSubmit.click());

    await waitFor(() => app.host.querySelector("#renter-invitation-email"));
    assert.equal(app.host.querySelector("#renter-invitation-name"), null, "name must NOT be collected from landlord");
    assert.equal(app.host.querySelector("#renter-invitation-phone"), null, "phone must NOT be collected from landlord");
    const identifyCall = app.calls.find((call) => call.url.endsWith("/api/landlord/renters/identify"));
    assert.ok(identifyCall, "ID lookup request reached the API boundary");
    assert.deepEqual(identifyCall.data, { nationalId: values[3] });
    assert.ok(identifyCall.idempotencyKey);

    await setInput(app.host.querySelector("#renter-invitation-email"), values[1]);
    await require("react").act(async () => manualSubmit.click());

    await waitFor(() => app.host.textContent.includes("Renter Registration Link Sent") ||
      app.host.querySelector('[aria-invalid="true"]'));
    const manualCall = app.calls.find((call) => call.url.endsWith("/api/landlord/renters/manual"));
    assert.ok(manualCall, `manual registration request reached the API boundary: ${app.host.textContent}`);
    assert.deepEqual(manualCall.data, { identity: {
      name: "", email: values[1], phoneNumber: "", nationalId: values[3],
    } });
    assert.ok(manualCall.idempotencyKey);

    await require("react").act(async () => {
      [...app.host.querySelectorAll("button")]
        .find((button) => button.textContent.includes("Open emailed registration link"))
        .click();
    });
    await waitFor(() => app.host.querySelector("form"));
    assert.match(app.host.textContent, /Jordan Renter/);
    assert.match(app.host.textContent, /A landlord/);
    assert.equal(app.host.textContent.includes("1234567890123456"), false, "full National ID must never be shown");
    const maskedField = [...app.host.querySelectorAll("form input")].find((el) => el.value === "************3456");
    assert.ok(maskedField, "masked National ID is rendered read-only");
    assert.equal(maskedField.readOnly, true);
    assert.equal(app.calls.filter((call) => call.url.endsWith("/confirm")).length, 0);

    const activationInputs = app.host.querySelectorAll("form input");
    for (const [index, value] of ["Jordan Renter", "jordan@example.com", "+250788123456", "************3456", "Password123!", "Password123!"].entries()) {
      if (index !== 1 && index !== 3) await setInput(activationInputs[index], value);
    }
    await agree(app.host);
    await confirmForm(app.host);
    await waitFor(() => app.host.textContent.includes("Your renter account has been created"));
    assert.equal(app.calls.filter((call) => call.url.endsWith("/confirm")).length, 1);
  } finally { await app.dispose(); }
});

test("opening the email link only loads context; a browser refresh after URL scrubbing requires the link again", async () => {
  const app = await mountInvitation();
  try {
    assert.equal(app.calls.filter((call) => call.url.endsWith("/confirm")).length, 0);
    assert.equal(app.dom.location.hash, "");
    app.dom.window.location.hash = "";
    await app.restart();
    await waitFor(() => app.host.textContent.includes("Open the registration link from your email"));
    assert.equal(app.calls.filter((call) => call.url.endsWith("/invitation-context")).length, 1);
    assert.equal(app.calls.filter((call) => call.url.endsWith("/confirm")).length, 0);
  } finally { try { await app.dispose(); } catch {} }
});

for (const [state, status] of [["invalid", 400], ["expired", 404], ["revoked", 403], ["canceled", 404], ["already-used", 404]]) {
  test(`${state} email links show a safe unavailable state`, async () => {
    const app = await mountInvitation({ contextStatus: status });
    try {
      await waitFor(() => app.host.querySelector('[role="alert"]'));
      assert.match(app.host.textContent, /invalid, expired, canceled, or already used/i);
      assert.doesNotMatch(app.host.textContent, /AxiosError|ERR_BAD_REQUEST|unavailable from server/i);
      assert.equal(app.host.querySelector("form"), null);
    } finally { await app.dispose(); }
  });
}

for (const [locale, expected] of [
  ["en", /identity details do not match the invitation/i],
  ["rw", /amakuru y'irangamuntu ntahuye n'ubutumire/i],
]) {
  test(`confirmation IDENTITY_CONFLICT uses ${locale.toUpperCase()} UI copy`, async () => {
    const app = await mountInvitation({ locale });
    try {
      const api = require("../../lib/axios.ts").default;
      const baseAdapter = api.defaults.adapter;
      api.defaults.adapter = async (config) => {
        if (config.url.endsWith("/confirm")) {
          const response = { status: 409, data: { success: false, code: "IDENTITY_CONFLICT", message: "Raw server English" }, headers: {}, config };
          const { AxiosError } = await import("axios");
          throw new AxiosError("conflict", "ERR_BAD_REQUEST", config, undefined, response);
        }
        return baseAdapter(config);
      };
      await agree(app.host);
      await confirmForm(app.host);
      await waitFor(() => app.host.querySelector('[role="alert"]'));
      assert.match(app.host.textContent, expected);
      assert.doesNotMatch(app.host.textContent, /Raw server English/);
    } finally { await app.dispose(); }
  });
}

test("resend uses the current capability and reopening the refreshed email uses the new capability", async () => {
  const app = await mountInvitation();
  try {
    const resendButton = [...app.host.querySelectorAll("button")].find((button) => /Send a new registration link/.test(button.textContent));
    assert.ok(resendButton);
    await require("react").act(async () => resendButton.click());
    await waitFor(() => app.host.textContent.includes("A new registration link was requested"));
    const resend = app.calls.find((call) => call.url.endsWith("/participants/RENTER/resend"));
    assert.equal(resend.capability, firstCapability);
    await assertCapabilityNotRetained(app.queryClient, firstCapability);
    await app.restart(`/auth/renter/activate#requestId=${requestId}&capability=${refreshedCapability}`);
    await waitFor(() => app.host.querySelector("form"));
    assert.equal(app.calls.at(-1).capability, refreshedCapability);
  } finally { try { await app.dispose(); } catch {} }
});

test("rapid duplicate submits are guarded while confirmation is pending", async () => {
  let release;
  const deferredConfirm = { promise: new Promise((resolve) => { release = resolve; }) };
  const app = await mountInvitation({ deferredConfirm });
  try {
    await agree(app.host);
    await confirmForm(app.host);
    await confirmForm(app.host);
    assert.equal(app.calls.filter((call) => call.url.endsWith("/confirm")).length, 1);
    release();
    await waitFor(() => app.host.textContent.includes("Consent confirmed"));
  } finally { await app.dispose(); }
});
