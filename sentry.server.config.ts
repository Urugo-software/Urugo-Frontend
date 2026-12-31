import * as Sentry from "@sentry/nextjs";
import type { Breadcrumb, ErrorEvent, ExhaustiveDataCollection } from "@sentry/nextjs";

const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN?.trim() || "";
const SENSITIVE_KEY_RE = /auth|cookie|token|secret|password|passwd|api[-_]?key|credential|body|payload|email|phone|ssn|national[-_]?id/i;
const SENSITIVE_PARAM_NAME =
  "(?:(?:access|refresh|id|auth|reset|csrf|client|verification|invite)[-_]?)?(?:token|api[-_]?key|key|secret|password|passwd|auth|code|session(?:[-_]?id)?|email|phone|signature|sig|jwt)";
const SENSITIVE_QUERY_PARAM_RE = new RegExp(
  `([?&]${SENSITIVE_PARAM_NAME}=)[^&#\\s]*`,
  "gi",
);
const ENCODED_SENSITIVE_QUERY_PARAM_RE = new RegExp(
  `((?:%3f|%26)${SENSITIVE_PARAM_NAME}%3d)(?:(?!%26|%23)[^&#\\s])*`,
  "gi",
);
const ENCODED_EMAIL_RE =
  /(?:[A-Z0-9._+-]|%2[be])+%40(?:[A-Z0-9.-]|%2e)+(?:\.|%2e)[A-Z]{2,}/gi;
const PHONE_RE =
  /(?<![\w.])(?:\+\d{1,3}[\s.-]?(?:\(\d{1,4}\)[\s.-]?)?\d{2,4}(?:[\s.-]?\d{2,4}){1,3}|\(\d{2,4}\)[\s.-]?\d{3,4}[\s.-]?\d{3,4}|07\d{8}|0\d{2,3}[\s.-]\d{3}[\s.-]\d{3,4}|\d{3}[\s.-]\d{3}[\s.-]\d{4})(?![\w.])/g;

export function scrubText(value: string): string {
  return value
    .replace(/postgres(?:ql)?:\/\/[^\s]+/gi, "[REDACTED_DB_URL]")
    .replace(/(bearer\s+)[a-zA-Z0-9._-]+/gi, "$1[REDACTED]")
    .replace(SENSITIVE_QUERY_PARAM_RE, "$1[REDACTED]")
    .replace(ENCODED_SENSITIVE_QUERY_PARAM_RE, "$1[REDACTED]")
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "[REDACTED_EMAIL]")
    .replace(ENCODED_EMAIL_RE, "[REDACTED_EMAIL]")
    .replace(PHONE_RE, "[REDACTED_PHONE]");
}

function sanitizeValue(value: unknown, seen = new WeakSet<object>()): unknown {
  if (typeof value === "string") return scrubText(value);
  if (value === null || typeof value !== "object") return value;
  if (seen.has(value)) return "[CIRCULAR]";
  seen.add(value);
  try {
    if (Array.isArray(value)) {
      return value.map((item) => sanitizeValue(item, seen));
    }
    const clean: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) {
      if (SENSITIVE_KEY_RE.test(k)) continue;
      clean[k] = sanitizeValue(v, seen);
    }
    return clean;
  } finally {
    seen.delete(value);
  }
}

export function sanitizeBreadcrumb(breadcrumb: Breadcrumb): Breadcrumb {
  const next: Breadcrumb = { ...breadcrumb };
  if (typeof next.message === "string") next.message = scrubText(next.message);
  if (next.data && typeof next.data === "object") {
    next.data = sanitizeValue(next.data) as Record<string, unknown>;
  }
  return next;
}

export function sanitizeContexts(
  contexts: Record<string, unknown> | undefined,
): Record<string, unknown> | undefined {
  if (!contexts || typeof contexts !== "object") return contexts;
  return sanitizeValue(contexts) as Record<string, unknown>;
}

export function sanitizeEvent(event: ErrorEvent): ErrorEvent {
  delete event.user;
  delete event.extra;
  if (event.request) {
    delete event.request.headers;
    delete event.request.cookies;
    delete event.request.data;
    delete event.request.query_string;
    if (typeof event.request.url === "string") {
      event.request.url = scrubText(event.request.url);
    }
  }
  if (event.breadcrumbs) {
    event.breadcrumbs = event.breadcrumbs.map(sanitizeBreadcrumb);
  }
  if (event.contexts) {
    event.contexts = sanitizeContexts(
      event.contexts as Record<string, unknown>,
    ) as typeof event.contexts;
  }
  if (event.message) event.message = scrubText(event.message);
  if (event.exception?.values) {
    for (const ex of event.exception.values) {
      if (ex.value) ex.value = scrubText(ex.value);
    }
  }
  return event;
}

const dataCollection = {
  userInfo: false,
  cookies: false,
  httpHeaders: false,
  httpBodies: [],
  urlQueryParams: false,
  graphQL: { document: false, variables: false },
  genAI: { inputs: false, outputs: false },
  mcp: { inputs: false, outputs: false },
  databaseQueryData: false,
  queues: false,
  hostName: false,
  stackFrameVariables: false,
  frameContextLines: 0,
} satisfies ExhaustiveDataCollection;

if (dsn) {
  Sentry.init({
    dsn,
    environment: process.env.NODE_ENV || "development",
    tracesSampleRate: 0,
    dataCollection,
    beforeBreadcrumb(breadcrumb) {
      return sanitizeBreadcrumb(breadcrumb);
    },
    beforeSend(event) {
      return sanitizeEvent(event);
    },
  });
}
