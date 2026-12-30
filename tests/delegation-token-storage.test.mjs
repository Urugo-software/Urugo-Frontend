import test from "node:test";
import assert from "node:assert/strict";
import {
  clearDelegationToken,
  consumeDelegationToken,
  stashDelegationToken,
} from "../utils/delegation-token-storage.ts";

function installMockWindow() {
  const store = new Map();
  globalThis.window = {
    sessionStorage: {
      setItem: (k, v) => store.set(k, v),
      getItem: (k) => (store.has(k) ? store.get(k) : null),
      removeItem: (k) => store.delete(k),
    },
  };
  return store;
}

test("stashDelegationToken and consumeDelegationToken scope to exact requestId and clear immediately", () => {
  const store = installMockWindow();
  stashDelegationToken("req_A", "tok_secret_123");
  assert.equal(store.size, 1);

  // Wrong requestId must reject and STILL clear temporary storage
  assert.equal(consumeDelegationToken("req_B"), "");
  assert.equal(store.size, 0);

  // Matching requestId returns token and clears immediately
  stashDelegationToken("req_A", "tok_secret_456");
  assert.equal(consumeDelegationToken("req_A"), "tok_secret_456");
  assert.equal(store.size, 0);

  // Second read returns empty
  assert.equal(consumeDelegationToken("req_A"), "");

  // Explicit clear works
  stashDelegationToken("req_C", "tok_c");
  clearDelegationToken();
  assert.equal(store.size, 0);
  delete globalThis.window;
});
