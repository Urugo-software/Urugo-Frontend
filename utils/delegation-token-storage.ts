const STORAGE_KEY = "urugo:delegation-approval-token";

interface StoredTokenEntry {
  requestId: string;
  token: string;
}

/**
 * Same-tab, request-scoped approval token storage across auth redirects.
 * - Strictly stored in sessionStorage (never localStorage or query strings).
 * - Cleared immediately upon read so another requestId can never reuse it.
 */
export function stashDelegationToken(requestId: string, token: string): void {
  if (typeof window === "undefined") return;
  const trimmedReq = requestId.trim();
  const trimmedTok = token.trim();
  if (!trimmedReq || !trimmedTok) return;
  try {
    const entry: StoredTokenEntry = { requestId: trimmedReq, token: trimmedTok };
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(entry));
  } catch {
    // Ignore storage quota/privacy mode failures; user can still paste token manually.
  }
}

export function consumeDelegationToken(requestId: string): string {
  if (typeof window === "undefined") return "";
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    // Always remove immediately so token never persists or crosses requests.
    window.sessionStorage.removeItem(STORAGE_KEY);
    if (!raw) return "";
    const parsed = JSON.parse(raw) as Partial<StoredTokenEntry>;
    if (parsed.requestId !== requestId.trim() || typeof parsed.token !== "string") return "";
    return parsed.token.trim();
  } catch {
    return "";
  }
}

export function clearDelegationToken(): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore.
  }
}
