export interface SelectableMonthLike {
  id: string;
  billingYear: number;
  billingMonth: number;
  expectedAmount: number;
  amountPaid: number;
  remainingBalance: number;
  effectiveStatus: string;
  pendingReservedAmount?: number;
  isReservedByPendingPayment?: boolean;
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
        : a.billingMonth - b.billingMonth,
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
