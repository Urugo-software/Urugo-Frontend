import type {
  EffectiveObligationState,
} from "@/api/renter-history.api";
import type {
  IssueStatus,
  PaymentRejectionCategory,
  TenancyPayment,
} from "@/types/landlord";
import type { StatusTone } from "@/components/shared/StatusBadge";

export interface ObligationPolicyBadgeMeta {
  state: EffectiveObligationState;
  tone: StatusTone;
  isRestricting: boolean;
  isHiddenFromOtherLandlords: boolean;
}

export const GENUINE_TENANCY_STATUSES = new Set([
  "ACTIVE",
  "GRACE_PERIOD",
  "TERMINATED",
  "EXPIRED",
]);

export const ENDED_TENANCY_STATUSES = new Set([
  "TERMINATED",
  "EXPIRED",
]);

export function getObligationPolicyTone(
  state: EffectiveObligationState,
): ObligationPolicyBadgeMeta {
  switch (state) {
    case "ACTIVE":
      return {
        state,
        tone: "danger",
        isRestricting: true,
        isHiddenFromOtherLandlords: false,
      };
    case "DISPUTED_SUSPENDED":
      return {
        state,
        tone: "warning",
        isRestricting: false,
        isHiddenFromOtherLandlords: true,
      };
    case "ACTIVE_DISPUTE_EXPIRED":
      return {
        state,
        tone: "danger",
        isRestricting: true,
        isHiddenFromOtherLandlords: false,
      };
    case "SETTLED":
      return {
        state,
        tone: "success",
        isRestricting: false,
        isHiddenFromOtherLandlords: true,
      };
    case "WITHDRAWN":
    case "CLOSED":
      return {
        state,
        tone: "neutral",
        isRestricting: false,
        isHiddenFromOtherLandlords: true,
      };
  }
}

export function parseEvidenceUrlLines(raw: string): {
  valid: boolean;
  urls: string[];
  invalidUrl?: string;
} {
  const lines = raw
    .split(/\r?\n|,/)
    .map((line) => line.trim())
    .filter(Boolean);

  const urls: string[] = [];
  const seen = new Set<string>();

  for (const line of lines) {
    try {
      const parsed = new URL(line);
      const host = parsed.hostname.toLowerCase();
      if (
        parsed.protocol !== "https:" ||
        parsed.username ||
        parsed.password ||
        host === "localhost" ||
        host.endsWith(".local") ||
        host.endsWith(".internal") ||
        /^127\.|^10\.|^192\.168\.|^0\.0\.0\.0$/.test(host)
      ) {
        return { valid: false, urls: [], invalidUrl: line };
      }
      const canonical = parsed.toString();
      if (!seen.has(canonical)) {
        seen.add(canonical);
        urls.push(canonical);
      }
    } catch {
      return { valid: false, urls: [], invalidUrl: line };
    }
  }

  if (urls.length > 10) {
    return { valid: false, urls: [], invalidUrl: urls[10] };
  }

  return { valid: true, urls };
}

export function extractApiErrorMessage(error: unknown, fallback: string): string {
  if (typeof error === "object" && error !== null) {
    const resp = (error as { response?: { data?: { message?: unknown } } }).response;
    if (typeof resp?.data?.message === "string" && resp.data.message.trim()) {
      return resp.data.message;
    }
    if ("message" in error && typeof (error as { message?: unknown }).message === "string") {
      const msg = (error as { message: string }).message.trim();
      if (msg && !msg.startsWith("Request failed with status code")) return msg;
    }
  }
  return fallback;
}

export function extractApiErrorStatus(error: unknown): number | undefined {
  if (typeof error === "object" && error !== null) {
    const respStatus = (error as { response?: { status?: unknown } }).response?.status;
    if (typeof respStatus === "number") return respStatus;
    const direct = (error as { status?: unknown }).status;
    if (typeof direct === "number") return direct;
  }
  return undefined;
}

// Preserved payment-rejection helpers used by landlord payment screens.
export const PAYMENT_REJECTION_OPTIONS: Array<{
  value: PaymentRejectionCategory;
  label: string;
  createsUnpaidBalance: boolean;
  helper: string;
}> = [
  {
    value: "money_not_received",
    label: "Money not received",
    createsUnpaidBalance: true,
    helper: "Adds this rent period to the renter's unpaid balance.",
  },
  {
    value: "wrong_amount",
    label: "Incorrect amount paid",
    createsUnpaidBalance: true,
    helper: "Flags a remaining unpaid rent balance for this period.",
  },
  {
    value: "duplicate_payment",
    label: "Duplicate submission",
    createsUnpaidBalance: false,
    helper: "Dismisses duplicate proof without creating unpaid debt.",
  },
  {
    value: "invalid_receipt",
    label: "Unreadable or mismatched receipt",
    createsUnpaidBalance: false,
    helper: "Asks renter to re-upload proof without marking debt.",
  },
  {
    value: "other",
    label: "Other administrative reason",
    createsUnpaidBalance: false,
    helper: "Records rejection notes without creating unpaid debt.",
  },
];

export function doesRejectionCreateUnpaidBalance(
  category?: PaymentRejectionCategory,
): boolean {
  return category === "money_not_received" || category === "wrong_amount";
}

export function calculateUnpaidRentFromPayments(
  payments: readonly TenancyPayment[],
): number {
  return payments
    .filter((payment) => {
      if (payment.status !== "Rejected") return false;
      if (typeof payment.createsUnpaidBalance === "boolean") {
        return payment.createsUnpaidBalance;
      }
      return doesRejectionCreateUnpaidBalance(payment.rejectionCategory);
    })
    .reduce((sum, payment) => sum + payment.amountRwf, 0);
}

// Preserved legacy helper signature for unrelated admin/overview views.
export interface IssueStatusMeta {
  label: string;
  description: string;
  tone: StatusTone;
  isConfirmedObligation: boolean;
}

export function getIssueStatusMeta(status: IssueStatus): IssueStatusMeta {
  switch (status) {
    case "Reported":
    case "Unresolved":
      return {
        label: "Active obligation",
        description: "Reported unpaid rental obligation active on Urugo.",
        tone: "danger",
        isConfirmedObligation: false,
      };
    case "Disputed":
      return {
        label: "Disputed (7-day window)",
        description: "Hidden from other landlords during the 7-day private resolution period.",
        tone: "warning",
        isConfirmedObligation: false,
      };
    case "Confirmed":
      return {
        label: "Active (Dispute expired)",
        description: "Unresolved after 7-day dispute window; does not establish legal validity.",
        tone: "danger",
        isConfirmedObligation: true,
      };
    case "Resolved":
      return {
        label: "Settled",
        description: "Obligation marked settled; restriction cleared.",
        tone: "success",
        isConfirmedObligation: false,
      };
    case "Rejected":
      return {
        label: "Withdrawn",
        description: "Report withdrawn by reporting landlord; restriction cleared.",
        tone: "neutral",
        isConfirmedObligation: false,
      };
  }
}

export function isIssueActionable(status: IssueStatus): boolean {
  return status === "Reported" || status === "Unresolved" || status === "Disputed";
}
