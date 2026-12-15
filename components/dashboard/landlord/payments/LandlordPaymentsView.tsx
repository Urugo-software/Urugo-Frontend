"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import toast from "react-hot-toast";
import type { LandlordPaymentDto, LandlordPaymentStatus } from "@/api/landlord-payments.api";
import SectionError from "@/components/shared/SectionError";
import SectionLoading from "@/components/shared/SectionLoading";
import { Button } from "@/components/ui/button";
import {
  useConfirmLandlordPaymentMutation,
  useLandlordPayments,
  useRejectLandlordPaymentMutation,
} from "@/hooks/query/landlord-payments.hooks";
import { LandlordPaymentRow } from "./LandlordPaymentRow";
import { RecordOfflinePaymentModal } from "./RecordOfflinePaymentModal";
import { RejectPaymentModal } from "./RejectPaymentModal";

const STATUS_TABS: Array<"ALL" | LandlordPaymentStatus> = [
  "ALL", "PENDING", "CONFIRMED", "PAID", "FAILED", "CANCELLED", "EXPIRED", "REFUNDED", "REVERSED",
];

export function LandlordPaymentsView() {
  const t = useTranslations("landlord.payments.live");
  const [statusFilter, setStatusFilter] = useState<"ALL" | LandlordPaymentStatus>("ALL");
  const [page, setPage] = useState(1);
  const [rejectTarget, setRejectTarget] = useState<LandlordPaymentDto | null>(null);
  const [rejectError, setRejectError] = useState<string | null>(null);
  const [isOfflineOpen, setIsOfflineOpen] = useState(false);

  const query = useLandlordPayments({
    page,
    limit: 20,
    ...(statusFilter !== "ALL" ? { status: statusFilter } : {}),
  });
  const confirmMutation = useConfirmLandlordPaymentMutation();
  const rejectMutation = useRejectLandlordPaymentMutation();

  const handleConfirm = (paymentId: string) => {
    confirmMutation.mutate(
      { paymentId },
      {
        onSuccess: () => toast.success(t("confirmSuccess")),
        onError: (err: unknown) => toast.error(err instanceof Error ? err.message : t("confirmError")),
      },
    );
  };

  const handleRejectConfirm = (paymentId: string, reason: string) => {
    setRejectError(null);
    rejectMutation.mutate(
      { paymentId, reason },
      {
        onSuccess: () => {
          toast.success(t("rejectSuccess"));
          setRejectTarget(null);
        },
        onError: (err: unknown) => {
          const msg = err instanceof Error ? err.message : t("rejectError");
          setRejectError(msg);
          toast.error(msg);
        },
      },
    );
  };

  if (query.isLoading) return <SectionLoading message={t("loading")} />;
  if (query.isError) return <SectionError message={t("loadError")} onRetry={() => void query.refetch()} />;

  const payments = query.data?.payments ?? [];
  const pagination = query.data?.pagination;
  const isBusy = confirmMutation.isPending || rejectMutation.isPending;

  return (
    <div className="min-h-0 flex-1 space-y-6 overflow-y-auto bg-surface/30 p-4 pb-16 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">{t("title")}</h2>
          <p className="mt-1 text-sm text-body">{t("subtitle")}</p>
        </div>
        <Button type="button" className="rounded-none text-xs" onClick={() => setIsOfflineOpen(true)}>{t("recordOfflineBtn")}</Button>
      </div>

      <div className="flex flex-wrap gap-2">
        {STATUS_TABS.map((tab) => (
          <Button key={tab} type="button" size="sm" variant={statusFilter === tab ? "default" : "outline"} onClick={() => { setStatusFilter(tab); setPage(1); }}>{t(`statuses.${tab}`)}</Button>
        ))}
      </div>

      <div className="divide-y divide-line border border-line bg-white">
        {payments.length === 0 ? (
          <p className="p-6 text-sm text-body">{t("emptyForFilter")}</p>
        ) : (
          payments.map((payment) => (
            <LandlordPaymentRow
              key={payment.id}
              payment={payment}
              isBusy={isBusy}
              onConfirm={handleConfirm}
              onReject={() => { setRejectError(null); setRejectTarget(payment); }}
            />
          ))
        )}
      </div>

      {pagination && pagination.totalPages > 1 ? (
        <div className="flex items-center justify-end gap-2">
          <Button type="button" size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>{t("previousPage")}</Button>
          <span className="text-xs text-body">{t("pageOf", { page: pagination.page, pages: pagination.totalPages })}</span>
          <Button type="button" size="sm" variant="outline" disabled={page >= pagination.totalPages} onClick={() => setPage((p) => p + 1)}>{t("nextPage")}</Button>
        </div>
      ) : null}

      <RejectPaymentModal payment={rejectTarget} isSubmitting={rejectMutation.isPending} errorMessage={rejectError} onClose={() => { setRejectError(null); setRejectTarget(null); }} onConfirm={handleRejectConfirm} />
      <RecordOfflinePaymentModal open={isOfflineOpen} onClose={() => setIsOfflineOpen(false)} />
    </div>
  );
}
