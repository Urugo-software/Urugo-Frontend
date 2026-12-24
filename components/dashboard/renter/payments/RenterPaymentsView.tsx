"use client";

import Link from "next/link";
import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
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
import { useRenterLeaseParam } from "@/hooks/useRenterLeaseParam";
import type { AppLocale } from "@/i18n/config";
import { formatRwfLocalized } from "@/i18n/formatting";
import { LeaseSelect } from "./LeaseSelect";
import { RenterPaymentHistoryRow } from "./RenterPaymentHistoryRow";

export function RenterPaymentsView() {
  const t = useTranslations("renter.payments.live");
  const locale = useLocale() as AppLocale;
  const leasesQ = useRenterLeasesQuery();
  const leases = leasesQ.data ?? [];
  const { activeLeaseId, setLeaseId } = useRenterLeaseParam(leases);
  const [page, setPage] = useState(1);
  const [pageLeaseId, setPageLeaseId] = useState(activeLeaseId);
  if (pageLeaseId !== activeLeaseId) {
    setPageLeaseId(activeLeaseId);
    setPage(1);
  }

  const obligationsQ = useRenterLeaseObligationsQuery(activeLeaseId);
  const paymentsQ = useRenterPaymentsQuery(page, activeLeaseId, !leasesQ.isLoading);
  const cancelMutation = useCancelRenterPaymentMutation();

  if (leasesQ.isLoading || paymentsQ.isPending) return <SectionLoading message={t("loading")} />;
  if (leasesQ.isError || obligationsQ.isError || paymentsQ.isError) {
    return <SectionError message={t("loadError")} onRetry={() => { void leasesQ.refetch(); void obligationsQ.refetch(); void paymentsQ.refetch(); }} />;
  }

  const summary = obligationsQ.data?.summary;
  const isObligationsPending = Boolean(activeLeaseId) && (obligationsQ.isLoading || !summary);
  const payments = paymentsQ.data?.payments ?? [];
  const pagination = paymentsQ.data?.pagination;
  const payRentHref = activeLeaseId ? `/renter/payments/pay-rent?leaseId=${encodeURIComponent(activeLeaseId)}` : "/renter/payments/pay-rent";

  const handleCancel = (paymentId: string) => {
    cancelMutation.mutate(
      { paymentId },
      { onSuccess: () => toast.success(t("cancelSuccess")), onError: () => toast.error(t("cancelError")) },
    );
  };

  return (
    <div className="min-h-0 flex-1 space-y-6 overflow-y-auto bg-surface/30 p-4 pb-16 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">{t("title")}</h2>
          <p className="mt-1 text-sm text-body">{t("subtitle")}</p>
        </div>
        <Link href={payRentHref} className="border border-brand bg-brand px-4 py-2 text-sm font-semibold text-white">
          {t("selectMonthsCta")}
        </Link>
      </div>

      {leases.length > 1 ? (
        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="renter-payments-lease" className="text-sm font-semibold text-ink">{t("leaseLabel")}</label>
          <LeaseSelect id="renter-payments-lease" label={t("leaseLabel")} leases={leases} value={activeLeaseId} onChange={setLeaseId} />
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="border border-line bg-white p-4">
          <span className="text-[13px] font-semibold uppercase text-faint">{t("outstandingBalance")}</span>
          <p className="mt-2 font-epilogue text-xl font-bold text-ink">{isObligationsPending ? t("loadingAmount") : formatRwfLocalized(summary?.outstandingDueAmount ?? summary?.overdueAmount ?? 0, locale)}</p>
        </div>
        <div className="border border-line bg-white p-4">
          <span className="text-[13px] font-semibold uppercase text-faint">{t("totalPaid")}</span>
          <p className="mt-2 font-epilogue text-xl font-bold text-success">{isObligationsPending ? t("loadingAmount") : formatRwfLocalized(summary?.totalAmountPaid ?? 0, locale)}</p>
        </div>
        <div className="border border-line bg-white p-4">
          <span className="text-[13px] font-semibold uppercase text-faint">{t("overdueAmount")}</span>
          <p className="mt-2 font-epilogue text-xl font-bold text-danger">{isObligationsPending ? t("loadingAmount") : formatRwfLocalized(summary?.overdueAmount ?? 0, locale)}</p>
        </div>
      </div>

      <div className="divide-y divide-line border border-line bg-white">
        {payments.length === 0 ? (
          <p className="p-6 text-sm text-body">{t("emptyForLease")}</p>
        ) : (
          payments.map((p) => <RenterPaymentHistoryRow key={p.id} payment={p} isCancelling={cancelMutation.isPending} onCancel={handleCancel} />)
        )}
      </div>

      {pagination && pagination.pages > 1 ? (
        <div className="flex items-center justify-end gap-2">
          <Button type="button" size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>{t("previousPage")}</Button>
          <span className="text-sm text-body">{t("pageOf", { page: pagination.page, pages: pagination.pages })}</span>
          <Button type="button" size="sm" variant="outline" disabled={page >= pagination.pages} onClick={() => setPage((p) => p + 1)}>{t("nextPage")}</Button>
        </div>
      ) : null}
    </div>
  );
}
