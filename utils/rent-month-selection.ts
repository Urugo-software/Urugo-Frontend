export const MAX_SELECTED_OBLIGATIONS = 24;

export interface SelectableMonthLike {
  id: string;
  billingYear: number;
  billingMonth: number;
  periodStart?: string;
  periodEnd?: string;
  dueDate?: string;
  expectedAmount: number;
  amountPaid: number;
  remainingBalance: number;
  effectiveStatus: string;
  isMoveInPeriodCharge?: boolean;
  isDueToday?: boolean;
  isFutureDue?: boolean;
  pendingReservedAmount?: number;
  isReservedByPendingPayment?: boolean;
}

const KIGALI_OFFSET_MS = 2 * 60 * 60 * 1000;

export function getKigaliTodayIso(now: Date = new Date()): string {
  const shifted = new Date(now.getTime() + KIGALI_OFFSET_MS);
  const y = shifted.getUTCFullYear();
  const m = String(shifted.getUTCMonth() + 1).padStart(2, "0");
  const d = String(shifted.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function getNextUpcomingDueDate(
  leases: ReadonlyArray<{ nextDueDate: string | null }>,
  now: Date = new Date(),
): { dateIso: string; daysUntil: number } | null {
  const todayMs = Date.parse(`${getKigaliTodayIso(now)}T00:00:00.000Z`);
  let best: { dateIso: string; daysUntil: number } | null = null;
  for (const lease of leases) {
    if (!lease.nextDueDate || lease.nextDueDate.length < 10) continue;
    const dateIso = lease.nextDueDate.slice(0, 10);
    const dueMs = Date.parse(`${dateIso}T00:00:00.000Z`);
    if (Number.isNaN(dueMs)) continue;
    const daysUntil = Math.round((dueMs - todayMs) / 86_400_000);
    if (daysUntil >= 1 && (!best || daysUntil < best.daysUntil)) {
      best = { dateIso, daysUntil };
    }
  }
  return best;
}

export function isObligationDueOrOverdue(
  ob: SelectableMonthLike,
  now?: Date,
): boolean {
  if (typeof ob.isFutureDue === "boolean") {
    return !ob.isFutureDue;
  }
  if (ob.dueDate && /^\d{4}-\d{2}-\d{2}/.test(ob.dueDate)) {
    const dueIso = ob.dueDate.slice(0, 10);
    const todayIso = getKigaliTodayIso(now);
    return dueIso <= todayIso;
  }
  return true;
}

export function isObligationPayableNow(
  ob: SelectableMonthLike,
  now?: Date,
): boolean {
  return isObligationSelectable(ob) && isObligationDueOrOverdue(ob, now);
}

export function getAutofillObligationIds<T extends SelectableMonthLike>(
  obligations: ReadonlyArray<T>,
  mode: string | null | undefined,
  now?: Date,
): string[] {
  if (mode !== "due" && mode !== "overdue") return [];
  const matches = obligations
    .filter((ob) =>
      mode === "overdue"
        ? isObligationSelectable(ob) && ob.effectiveStatus === "OVERDUE"
        : isObligationPayableNow(ob, now),
    )
    .sort((a, b) =>
      a.billingYear !== b.billingYear
        ? a.billingYear - b.billingYear
        : a.billingMonth !== b.billingMonth
          ? a.billingMonth - b.billingMonth
          : (a.isMoveInPeriodCharge ? 0 : 1) - (b.isMoveInPeriodCharge ? 0 : 1),
    );
  return matches.slice(0, MAX_SELECTED_OBLIGATIONS).map((ob) => ob.id);
}

export function formatMoveInPeriodRange(
  startIso: string | undefined,
  endIso: string | undefined,
  locale = "en",
): string {
  if (!startIso || !endIso) return "";
  const s = new Date(`${startIso.slice(0, 10)}T00:00:00.000Z`);
  // periodEnd is exclusive on the backend; display the last covered inclusive day.
  const eRaw = new Date(`${endIso.slice(0, 10)}T00:00:00.000Z`);
  if (Number.isNaN(s.getTime()) || Number.isNaN(eRaw.getTime())) {
    return `${startIso} – ${endIso}`;
  }
  const e = eRaw.getTime() > s.getTime() ? new Date(eRaw.getTime() - 86_400_000) : eRaw;
  const intlLocale = locale === "rw" ? "rw-RW" : "en-US";
  if (
    s.getUTCFullYear() === e.getUTCFullYear() &&
    s.getUTCMonth() === e.getUTCMonth()
  ) {
    const monthYear = new Intl.DateTimeFormat(intlLocale, {
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    }).format(s);
    const sDay = s.getUTCDate();
    const eDay = e.getUTCDate();
    return sDay === eDay ? `${sDay} ${monthYear}` : `${sDay}–${eDay} ${monthYear}`;
  }
  const fmt = new Intl.DateTimeFormat(intlLocale, {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
  return `${fmt.format(s)} – ${fmt.format(e)}`;
}

export type ObligationTimingTag = "overdue" | "dueNow" | "upcoming";

export function getObligationTimingTag(
  ob: SelectableMonthLike,
  now?: Date,
): ObligationTimingTag {
  if (ob.effectiveStatus === "OVERDUE") return "overdue";
  if (ob.isDueToday) return "dueNow";
  if (!isObligationDueOrOverdue(ob, now)) return "upcoming";
  return "dueNow";
}

export interface CurrentMonthStatus {
  year: number;
  month: number;
  isCurrentMonthPaid: boolean;
  hasDueOrOverdue: boolean;
}

export function getCurrentMonthStatus<T extends SelectableMonthLike>(
  obligations: T[],
  now: Date = new Date(),
): CurrentMonthStatus {
  const todayIso = getKigaliTodayIso(now);
  const year = Number(todayIso.slice(0, 4));
  const month = Number(todayIso.slice(5, 7));

  const currentRegular = obligations.filter(
    (ob) => !ob.isMoveInPeriodCharge && ob.billingYear === year && ob.billingMonth === month,
  );
  const isCurrentMonthPaid =
    currentRegular.length > 0 &&
    currentRegular.every(
      (ob) =>
        ob.remainingBalance <= 0 ||
        ob.effectiveStatus === "PAID" ||
        ob.effectiveStatus === "SETTLED" ||
        ob.effectiveStatus === "WAIVED",
    );
  const hasDueOrOverdue = obligations.some(
    (ob) => isObligationSelectable(ob) && isObligationDueOrOverdue(ob, now),
  );

  return { year, month, isCurrentMonthPaid, hasDueOrOverdue };
}

export function getSelectableMoveInObligations<T extends SelectableMonthLike>(
  obligations: T[],
): T[] {
  return obligations.filter((ob) => {
    if (!ob.isMoveInPeriodCharge) return false;
    const hasBalance = ob.remainingBalance > 0;
    const isActiveStatus =
      ob.effectiveStatus !== "PAID" &&
      ob.effectiveStatus !== "SETTLED" &&
      ob.effectiveStatus !== "WAIVED";
    const isReserved = Boolean(ob.isReservedByPendingPayment || (ob.pendingReservedAmount ?? 0) > 0);
    return (hasBalance && isActiveStatus) || isReserved;
  });
}

export function getSelectableRegularObligations<T extends SelectableMonthLike>(
  obligations: T[],
): T[] {
  return obligations
    .filter((ob) => !ob.isMoveInPeriodCharge && isObligationSelectable(ob))
    .sort((a, b) =>
      a.billingYear !== b.billingYear
        ? a.billingYear - b.billingYear
        : a.billingMonth - b.billingMonth,
    );
}

export function getSelectableBillingYears<T extends SelectableMonthLike>(
  obligations: T[],
): number[] {
  const years = new Set<number>();
  for (const ob of getSelectableRegularObligations(obligations)) {
    years.add(ob.billingYear);
  }
  return Array.from(years).sort((a, b) => a - b);
}

export function getSelectableMonthsForYear<T extends SelectableMonthLike>(
  obligations: T[],
  year: number,
): T[] {
  return getSelectableRegularObligations(obligations).filter(
    (ob) => ob.billingYear === year,
  );
}

export function getDueMoveInObligations<T extends SelectableMonthLike>(
  obligations: T[],
  now?: Date,
): T[] {
  return obligations.filter((ob) => {
    if (!ob.isMoveInPeriodCharge) return false;
    if (!isObligationDueOrOverdue(ob, now)) return false;
    const hasBalance = ob.remainingBalance > 0;
    const isActiveStatus =
      ob.effectiveStatus !== "PAID" &&
      ob.effectiveStatus !== "SETTLED" &&
      ob.effectiveStatus !== "WAIVED";
    const isReserved = Boolean(ob.isReservedByPendingPayment || (ob.pendingReservedAmount ?? 0) > 0);
    return (hasBalance && isActiveStatus) || isReserved;
  });
}

export function getDueRegularObligations<T extends SelectableMonthLike>(
  obligations: T[],
  now?: Date,
): T[] {
  return obligations
    .filter((ob) => !ob.isMoveInPeriodCharge && isObligationPayableNow(ob, now))
    .sort((a, b) =>
      a.billingYear !== b.billingYear
        ? a.billingYear - b.billingYear
        : a.billingMonth - b.billingMonth,
    );
}

export function getEligibleBillingYears<T extends SelectableMonthLike>(
  obligations: T[],
  now?: Date,
): number[] {
  const years = new Set<number>();
  for (const ob of getDueRegularObligations(obligations, now)) {
    years.add(ob.billingYear);
  }
  return Array.from(years).sort((a, b) => a - b);
}

export function getEligibleMonthsForYear<T extends SelectableMonthLike>(
  obligations: T[],
  year: number,
  now?: Date,
): T[] {
  return getDueRegularObligations(obligations, now).filter(
    (ob) => ob.billingYear === year,
  );
}

export function formatPaymentNetworkLabel(network: string): string {
  if (network === "MTN_MOMO") return "MTN Mobile Money";
  if (network === "AIRTEL_MONEY") return "Airtel Money";
  return network;
}

export function formatBillingMonth(
  year: number,
  month: number,
  locale = "en",
): string {
  const d = new Date(Date.UTC(year, month - 1, 1));
  return new Intl.DateTimeFormat(locale === "rw" ? "rw-RW" : "en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(d);
}

export function formatBillingMonthName(
  year: number,
  month: number,
  locale = "en",
): string {
  const d = new Date(Date.UTC(year, month - 1, 1));
  return new Intl.DateTimeFormat(locale === "rw" ? "rw-RW" : "en-US", {
    month: "long",
    timeZone: "UTC",
  }).format(d);
}

export function getAvailableBillingYears<T extends SelectableMonthLike>(
  obligations: T[],
): number[] {
  const years = new Set<number>();
  for (const ob of obligations) {
    years.add(ob.billingYear);
  }
  return Array.from(years).sort((a, b) => a - b);
}

export function getDefaultBillingYear<T extends SelectableMonthLike>(
  obligations: T[],
): number | null {
  const years = getAvailableBillingYears(obligations);
  if (years.length === 0) return null;
  for (const year of years) {
    if (obligations.some((ob) => ob.billingYear === year && isObligationSelectable(ob))) {
      return year;
    }
  }
  return years[0] ?? null;
}

export function filterObligationsByYear<T extends SelectableMonthLike>(
  obligations: T[],
  year: number,
): T[] {
  return obligations
    .filter((ob) => ob.billingYear === year)
    .sort((a, b) => a.billingMonth - b.billingMonth);
}

export function addUniqueObligationId<T extends SelectableMonthLike>(
  selectedIds: string[],
  id: string,
  obligations: T[],
): string[] {
  if (selectedIds.includes(id)) return selectedIds;
  if (selectedIds.length >= MAX_SELECTED_OBLIGATIONS) return selectedIds;
  const target = obligations.find((ob) => ob.id === id);
  if (!target || !isObligationSelectable(target)) return selectedIds;
  return [...selectedIds, id];
}

export function removeObligationId(selectedIds: string[], id: string): string[] {
  return selectedIds.includes(id) ? selectedIds.filter((x) => x !== id) : selectedIds;
}

export function isObligationSelectable(ob: SelectableMonthLike): boolean {
  if (ob.remainingBalance <= 0) return false;
  if (ob.isReservedByPendingPayment || (ob.pendingReservedAmount ?? 0) > 0) {
    return false;
  }
  return (
    ob.effectiveStatus !== "PAID" &&
    ob.effectiveStatus !== "SETTLED" &&
    ob.effectiveStatus !== "WAIVED"
  );
}

/** Message key under `renter.payments.payRentLive.validation`. */
export type RentSelectionErrorKey =
  | "selectAtLeastOne"
  | "wholeAmount"
  | "amountPositive"
  | "amountExceeds";

export interface RentSelectionEvaluation<T extends SelectableMonthLike> {
  selected: T[];
  requiredFullTotal: number;
  canUsePartial: boolean;
  effectiveAmount: number;
  validationError: RentSelectionErrorKey | null;
}

export function evaluateRentMonthSelection<T extends SelectableMonthLike>(
  obligations: T[],
  selectedIds: string[],
  allowInstallments: boolean,
  customAmountInput: string,
): RentSelectionEvaluation<T> {
  const idSet = new Set(selectedIds);
  const selected = obligations
    .filter((o) => idSet.has(o.id) && isObligationSelectable(o))
    .sort((a, b) =>
      a.billingYear !== b.billingYear
        ? a.billingYear - b.billingYear
        : a.billingMonth !== b.billingMonth
          ? a.billingMonth - b.billingMonth
          : (a.isMoveInPeriodCharge ? 0 : 1) - (b.isMoveInPeriodCharge ? 0 : 1),
    );

  const requiredFullTotal = selected.reduce((sum, o) => sum + o.remainingBalance, 0);
  const canUsePartial = selected.length === 1 && allowInstallments;

  if (selected.length === 0) {
    return {
      selected,
      requiredFullTotal: 0,
      canUsePartial: false,
      effectiveAmount: 0,
      validationError: "selectAtLeastOne",
    };
  }

  if (!canUsePartial) {
    return {
      selected,
      requiredFullTotal,
      canUsePartial: false,
      effectiveAmount: requiredFullTotal,
      validationError: null,
    };
  }

  const trimmed = customAmountInput.trim();
  if (!trimmed) {
    return {
      selected,
      requiredFullTotal,
      canUsePartial: true,
      effectiveAmount: requiredFullTotal,
      validationError: null,
    };
  }

  if (!/^\d+$/.test(trimmed)) {
    return {
      selected,
      requiredFullTotal,
      canUsePartial: true,
      effectiveAmount: 0,
      validationError: "wholeAmount",
    };
  }

  const parsed = Number(trimmed);
  if (!Number.isSafeInteger(parsed) || parsed <= 0) {
    return {
      selected,
      requiredFullTotal,
      canUsePartial: true,
      effectiveAmount: 0,
      validationError: "amountPositive",
    };
  }
  if (parsed > requiredFullTotal) {
    return {
      selected,
      requiredFullTotal,
      canUsePartial: true,
      effectiveAmount: parsed,
      validationError: "amountExceeds",
    };
  }

  return {
    selected,
    requiredFullTotal,
    canUsePartial: true,
    effectiveAmount: parsed,
    validationError: null,
  };
}

export function generatePaymentIdempotencyKey(): string {
  const rand =
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  return `rpay-${rand}`;
}
