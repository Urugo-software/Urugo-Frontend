import { useLocale } from "next-intl";
import { StatusBadge, type StatusTone } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import type { AppLocale } from "@/i18n/config";
import { formatDateLocalized, formatRwfLocalized } from "@/i18n/formatting";
import type { LeaseObligationsResponseDto } from "@/lib/api/renter-payments.api";
import { formatBillingMonth } from "@/utils/rent-month-selection";

const OB_TONE: Record<string, StatusTone> = {
  PAID: "success",
  SETTLED: "success",
  PARTIALLY_PAID: "warning",
  UNPAID: "neutral",
  OVERDUE: "danger",
  SUSPENDED: "neutral",
  WAIVED: "neutral",
};

interface Props {
  data?: LeaseObligationsResponseDto;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  onRecordOffline: () => void;
}

export function TenancyObligationsSection({ data, isLoading, isError, onRetry, onRecordOffline }: Props) {
  const locale = useLocale() as AppLocale;
  const summary = data?.summary;
  const obligations = data?.obligations ?? [];

  return (
    <section className="space-y-4 border border-line bg-white p-5 shadow-2xs sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-faint">Rent Obligations Ledger</h2>
          <p className="mt-1 text-sm text-body">
            Authoritative monthly rent schedule, paid balances, and overdue/suspended totals.
          </p>
        </div>
        <Button type="button" size="sm" className="h-8 rounded-none text-xs" onClick={onRecordOffline}>
          Record Offline Payment
        </Button>
      </div>

      {isError ? (
        <div className="flex items-center justify-between border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
          <span>Could not load rent obligations for this tenancy.</span>
          <Button type="button" size="sm" variant="outline" className="h-7 rounded-none text-xs" onClick={onRetry}>Retry</Button>
        </div>
      ) : null}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="border border-line bg-surface/40 p-3.5">
          <span className="text-xs text-faint">Total Paid</span>
          <p className="mt-1 font-ibm text-base font-bold text-success">{formatRwfLocalized(summary?.totalAmountPaid ?? 0, locale)}</p>
        </div>
        <div className="border border-line bg-surface/40 p-3.5">
          <span className="text-xs text-faint">Outstanding Due</span>
          <p className="mt-1 font-ibm text-base font-bold text-ink">{formatRwfLocalized(summary?.outstandingDueAmount ?? summary?.overdueAmount ?? 0, locale)}</p>
        </div>
        <div className="border border-line bg-surface/40 p-3.5">
          <span className="text-xs text-faint">Overdue</span>
          <p className="mt-1 font-ibm text-base font-bold text-danger">{formatRwfLocalized(summary?.overdueAmount ?? 0, locale)}</p>
        </div>
        <div className="border border-line bg-surface/40 p-3.5">
          <span className="text-xs text-faint">Suspended</span>
          <p className="mt-1 font-ibm text-base font-bold text-body">{formatRwfLocalized(summary?.totalSuspendedAmount ?? 0, locale)}</p>
        </div>
      </div>

      {isLoading ? (
        <p className="py-3 text-xs text-body">Loading monthly rent obligations...</p>
      ) : obligations.length === 0 ? (
        <p className="border border-line bg-surface/40 p-4 text-xs text-body">
          No rent obligations have been materialized for this tenancy yet.
        </p>
      ) : (
        <div className="divide-y divide-line border border-line">
          {obligations.map((ob) => (
            <div key={ob.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs">
              <div>
                <p className="font-semibold text-ink">
                  {formatBillingMonth(ob.billingYear, ob.billingMonth, locale)}
                  {ob.isProrated ? " (Prorated)" : ""}
                </p>
                <p className="text-body">
                  Due {formatDateLocalized(ob.dueDate, locale)} · Expected {formatRwfLocalized(ob.expectedAmount, locale)} · Paid {formatRwfLocalized(ob.amountPaid, locale)}
                  {ob.suspendedAmount > 0 ? ` · Suspended ${formatRwfLocalized(ob.suspendedAmount, locale)}` : ""}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-ibm text-sm font-bold text-ink">{formatRwfLocalized(ob.remainingBalance, locale)}</span>
                <StatusBadge label={ob.effectiveStatus.replace("_", " ")} tone={OB_TONE[ob.effectiveStatus] ?? "neutral"} />
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
