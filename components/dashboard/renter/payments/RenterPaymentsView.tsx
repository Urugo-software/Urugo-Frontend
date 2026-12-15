"use client";

import Link from "next/link";
import { useState } from "react";
import { useLocale } from "next-intl";
import toast from "react-hot-toast";
import SectionError from "@/components/shared/SectionError";
import SectionLoading from "@/components/shared/SectionLoading";
import { Button } from "@/components/ui/button";
import {
  useCancelRenterPaymentMutation,
  useRenterLeaseObligationsQuery,
  useRenterLeasesQuery,
  useRenterPaymentsQuery,
} from "@/hooks/query/renter-payments.hooks";
import type { AppLocale } from "@/i18n/config";
import { formatRwfLocalized } from "@/i18n/formatting";
import { RenterPaymentHistoryRow } from "./RenterPaymentHistoryRow";

export function RenterPaymentsView() {
  const locale = useLocale() as AppLocale;
  const leasesQ = useRenterLeasesQuery();
  const leases = leasesQ.data ?? [];
  const [leaseOverride, setLeaseOverride] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  const activeLeaseId = leaseOverride ?? leases[0]?.id ?? null;
  const obligationsQ = useRenterLeaseObligationsQuery(activeLeaseId);
  const paymentsQ = useRenterPaymentsQuery(page, activeLeaseId);
  const cancelMutation = useCancelRenterPaymentMutation();

  if (leasesQ.isLoading || paymentsQ.isLoading) return <SectionLoading message="Loading rent payments..." />;
  if (leasesQ.isError || paymentsQ.isError) {
    return <SectionError message="Unable to load rent payments." onRetry={() => { void leasesQ.refetch(); void obligationsQ.refetch(); void paymentsQ.refetch(); }} />;
  }

  const summary = obligationsQ.data?.summary;
  const payments = paymentsQ.data?.payments ?? [];
  const pagination = paymentsQ.data?.pagination;

  const handleCancel = (paymentId: string) => {
    cancelMutation.mutate(
      { paymentId },
      {
        onSuccess: () => toast.success("Pending payment cancelled and month reservation released."),
        onError: () => toast.error("Could not cancel payment."),
      },
    );
  };

  return (
    <div className="min-h-0 flex-1 space-y-6 overflow-y-auto bg-surface/30 p-4 pb-16 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">Rent Payments</h2>
          <p className="mt-1 text-sm text-body">Track monthly rent balances and exact months covered by each payment.</p>
        </div>
        <Link href="/renter/payments/pay-rent" className="border border-brand bg-brand px-4 py-2 text-xs font-semibold text-white">
          Select Rent Months to Pay
        </Link>
      </div>

      {leases.length > 1 ? (
        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="renter-payments-lease" className="text-xs font-semibold text-ink">Lease:</label>
          <select
            id="renter-payments-lease"
            value={activeLeaseId ?? ""}
            onChange={(e) => { setLeaseOverride(e.target.value); setPage(1); }}
            className="w-full max-w-md border border-line bg-white px-3 py-2 text-sm"
          >
            {leases.map((l) => <option key={l.id} value={l.id}>{l.property?.title ?? l.id} ({l.status})</option>)}
          </select>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="border border-line bg-white p-4">
          <span className="text-xs font-semibold uppercase text-faint">Outstanding Balance</span>
          <p className="mt-2 font-ibm text-xl font-bold text-ink">{formatRwfLocalized(summary?.totalRemainingBalance ?? 0, locale)}</p>
        </div>
        <div className="border border-line bg-white p-4">
          <span className="text-xs font-semibold uppercase text-faint">Total Paid</span>
          <p className="mt-2 font-ibm text-xl font-bold text-success">{formatRwfLocalized(summary?.totalAmountPaid ?? 0, locale)}</p>
        </div>
        <div className="border border-line bg-white p-4">
          <span className="text-xs font-semibold uppercase text-faint">Overdue Amount</span>
          <p className="mt-2 font-ibm text-xl font-bold text-danger">{formatRwfLocalized(summary?.overdueAmount ?? 0, locale)}</p>
        </div>
      </div>

      <div className="divide-y divide-line border border-line bg-white">
        {payments.length === 0 ? (
          <p className="p-6 text-sm text-body">No payment records found for this lease.</p>
        ) : (
          payments.map((p) => <RenterPaymentHistoryRow key={p.id} payment={p} isCancelling={cancelMutation.isPending} onCancel={handleCancel} />)
        )}
      </div>

      {pagination && pagination.pages > 1 ? (
        <div className="flex items-center justify-end gap-2">
          <Button type="button" size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</Button>
          <span className="text-xs text-body">Page {pagination.page} of {pagination.pages}</span>
          <Button type="button" size="sm" variant="outline" disabled={page >= pagination.pages} onClick={() => setPage((p) => p + 1)}>Next</Button>
        </div>
      ) : null}
    </div>
  );
}
