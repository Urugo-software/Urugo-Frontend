import type { AppLocale } from "./config";

const RW_SHORT_MONTHS = [
  "Mut",
  "Gas",
  "Wer",
  "Mat",
  "Gic",
  "Kam",
  "Nya",
  "Kan",
  "Nze",
  "Ukw",
  "Ugu",
  "Uku",
] as const;

export function formatNumberLocalized(
  value: number,
  locale: AppLocale = "en",
): string {
  const safe = Number.isFinite(value) ? value : 0;
  return new Intl.NumberFormat(locale === "rw" ? "en-RW" : "en-US").format(
    safe,
  );
}

export function formatRwfLocalized(
  amount: number,
  locale: AppLocale = "en",
): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `${formatNumberLocalized(safe, locale)} RWF`;
}

export function formatDateLocalized(
  input: Date | string,
  locale: AppLocale = "en",
): string {
  const date = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(date.getTime())) {
    return typeof input === "string" ? input : "";
  }

  if (locale === "rw") {
    const day = String(date.getDate()).padStart(2, "0");
    const month = RW_SHORT_MONTHS[date.getMonth()] ?? "";
    return `${day} ${month} ${date.getFullYear()}`;
  }

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function formatDateTimeLocalized(
  input: Date | string,
  locale: AppLocale = "en",
): string {
  const date = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(date.getTime())) {
    return typeof input === "string" ? input : "";
  }

  const parts = new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Africa/Kigali",
  }).formatToParts(date);

  const byType = new Map(parts.map((p) => [p.type, p.value]));
  const day = byType.get("day") ?? "01";
  const monthIdx = Number(byType.get("month") ?? "1") - 1;
  const year = byType.get("year") ?? String(date.getUTCFullYear());
  const hour = byType.get("hour") ?? "00";
  const minute = byType.get("minute") ?? "00";

  if (locale === "rw") {
    const month = RW_SHORT_MONTHS[monthIdx] ?? "";
    return `${day} ${month} ${year}, ${hour}:${minute}`;
  }

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Africa/Kigali",
  }).format(date);
}
