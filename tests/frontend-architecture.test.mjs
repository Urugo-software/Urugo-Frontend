import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const BASELINE = JSON.parse(
  await readFile(new URL("./architecture-baseline.json", import.meta.url), "utf8"),
);
const MAX_LINES = BASELINE.maxComponentLines ?? 120;

const CLIENT_SIGNAL_REGEX =
  /\b(useState|useEffect|useLayoutEffect|useRef|useReducer|useContext|useCallback|useMemo|useTransition|useDeferredValue|useOptimistic|useActionState|useFormStatus|useImperativeHandle|useSyncExternalStore|useId|useRouter|usePathname|useSearchParams|useParams|useSelectedLayoutSegment|useSelectedLayoutSegments|useForm|useFieldArray|useWatch|useController|useQuery|useMutation|useInfiniteQuery|useQueryClient|useIsFetching|useDropzone|useEmblaCarousel|createContext|forwardRef|window|document|navigator|localStorage|sessionStorage|history|FileReader|ResizeObserver|IntersectionObserver|MutationObserver|requestAnimationFrame|cancelAnimationFrame|setTimeout|setInterval|clearTimeout|clearInterval|matchMedia|addEventListener)\b|\bon[A-Z][a-zA-Z]+\s*=|\buse[A-Z][a-zA-Z0-9_]*\s*\(|from\s+['"](framer-motion|recharts|react-hot-toast|zustand|@tanstack\/react-query|@base-ui\/react|@react-three\/fiber|@react-three\/drei|embla-carousel-react|react-dropzone|react-hook-form|next\/navigation)/;

async function collectTsxFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await collectTsxFiles(full)));
    } else if (entry.name.endsWith(".tsx")) {
      files.push(full);
    }
  }
  return files;
}

function toRelPosix(fullPath) {
  return path.relative(ROOT, fullPath).replace(/\\/g, "/");
}

function hasUseClientDirective(source) {
  return /^['"]use client['"]\s*;?/.test(source.trimStart());
}

function hasGenuineClientSignal(source) {
  const withoutServerSafeIntlHooks = source.replace(
    /\b(useTranslations|useLocale|useFormatter|useMessages|useNow|useTimeZone)\s*\(/g,
    "INTL_HOOK(",
  );
  return CLIENT_SIGNAL_REGEX.test(withoutServerSafeIntlHooks);
}

test("all new and non-legacy frontend .tsx components stay <= 120 lines and legacy files never grow", async () => {
  const files = [
    ...(await collectTsxFiles(path.join(ROOT, "app"))),
    ...(await collectTsxFiles(path.join(ROOT, "components"))),
  ].sort();

  const legacyCaps = BASELINE.legacyOversizedComponents ?? {};
  const violations = [];

  for (const rel of Object.keys(legacyCaps)) {
    if (rel.includes("/landlord/tenancies/")) {
      violations.push(`${rel}: Tenancies components must never be grandfathered above ${MAX_LINES} lines.`);
    }
  }

  for (const file of files) {
    const rel = toRelPosix(file);
    const content = await readFile(file, "utf8");
    const lines = content.split(/\r?\n/).length;

    if (lines <= MAX_LINES) continue;

    if (!(rel in legacyCaps)) {
      violations.push(`${rel}: ${lines} lines (limit ${MAX_LINES}). Split into smaller focused components.`);
    } else if (lines > legacyCaps[rel]) {
      violations.push(
        `${rel}: grew from ${legacyCaps[rel]} to ${lines} lines (legacy files may only shrink toward <= ${MAX_LINES}).`,
      );
    }
  }

  assert.deepEqual(violations, [], `Component size violations:\n${violations.join("\n")}`);
});

test("App Router page.tsx files remain Server Components without 'use client'", async () => {
  const appFiles = await collectTsxFiles(path.join(ROOT, "app"));
  const clientPages = [];

  for (const file of appFiles) {
    const rel = toRelPosix(file);
    if (!rel.endsWith("/page.tsx") && rel !== "app/page.tsx") continue;
    const content = await readFile(file, "utf8");
    if (hasUseClientDirective(content)) {
      clientPages.push(rel);
    }
  }

  assert.deepEqual(
    clientPages,
    [],
    `Page files must remain Server Components and isolate interactivity in child Client Components:\n${clientPages.join("\n")}`,
  );
});

test("new and non-legacy 'use client' components have genuine client-side requirements", async () => {
  const files = [
    ...(await collectTsxFiles(path.join(ROOT, "app"))),
    ...(await collectTsxFiles(path.join(ROOT, "components"))),
  ].sort();

  const legacyAllowlist = new Set(BASELINE.legacyUnnecessaryUseClient ?? []);
  const violations = [];

  for (const rel of legacyAllowlist) {
    if (rel.includes("/landlord/tenancies/")) {
      violations.push(`${rel}: Tenancies components must never be grandfathered for unnecessary 'use client'.`);
    }
  }

  for (const file of files) {
    const rel = toRelPosix(file);
    const content = await readFile(file, "utf8");
    if (!hasUseClientDirective(content)) continue;
    if (hasGenuineClientSignal(content)) continue;

    if (!legacyAllowlist.has(rel)) {
      violations.push(
        `${rel}: declares 'use client' without React client hooks, event handlers, browser APIs, or client-only libraries.`,
      );
    }
  }

  assert.deepEqual(
    violations,
    [],
    `Unnecessary 'use client' directives detected:\n${violations.join("\n")}`,
  );
});
