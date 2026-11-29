const DEFAULT_API_BASE_URL = "http://localhost:8080";

/** API modules already include /api in their paths, so the base URL must be the origin. */
export function normalizeApiBaseUrl(value: string | undefined): string {
  const configured = value?.trim() || DEFAULT_API_BASE_URL;
  const hasScheme = /^[a-z][a-z\d+.-]*:\/\//i.test(configured);
  const isLocalHost = /^(?:localhost|127\.0\.0\.1|0\.0\.0\.0)(?::\d+)?(?:\/|$)/i.test(configured);
  const withScheme = hasScheme ? configured : `${isLocalHost ? "http" : "https"}://${configured}`;
  return withScheme.replace(/\/+$/, "").replace(/\/api$/i, "");
}
