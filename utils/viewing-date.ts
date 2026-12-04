const KIGALI_OFFSET = "+02:00";

export function getKigaliDateTime(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Kigali",
    year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(now);
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return { date: `${values.year}-${values.month}-${values.day}`, time: `${values.hour}:${values.minute}` };
}

export function isFutureKigaliDateTime(date: string, time: string, now = new Date()) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) return false;
  const candidate = new Date(`${date}T${time}:00${KIGALI_OFFSET}`);
  if (Number.isNaN(candidate.getTime())) return false;
  const displayed = getKigaliDateTime(candidate);
  return displayed.date === date && displayed.time === time && candidate.getTime() > now.getTime();
}

export function isWithinKigaliViewingHorizon(date: string, time: string, now = new Date()) {
  if (!isFutureKigaliDateTime(date, time, now)) return false;
  const candidate = new Date(`${date}T${time}:00${KIGALI_OFFSET}`);
  return candidate.getTime() <= now.getTime() + 90 * 24 * 60 * 60 * 1000;
}

export function toKigaliDateTimeIso(date: string, time: string) {
  return `${date}T${time}:00${KIGALI_OFFSET}`;
}
