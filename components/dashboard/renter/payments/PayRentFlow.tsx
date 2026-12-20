"use client";

import { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import toast from "react-hot-toast";
import SectionError from "@/components/shared/SectionError";
import SectionLoading from "@/components/shared/SectionLoading";
import {
  useInitiateRenterPaymentMutation,
  useRenterLeaseObligationsQuery,
} from "@/hooks/query/renter-payments.hooks";
import type { AppLocale } from "@/i18n/config";
import { formatRwfLocalized } from "@/i18n/formatting";
import type { InitiateRenterPaymentResultDto, RenterLeaseSummaryDto } from "@/lib/api/renter-payments.api";
import {
  addUniqueObligationId,
  evaluateRentMonthSelection,
  generatePaymentIdempotencyKey,
  removeObligationId,
} from "@/utils/rent-month-selection";
import { LeaseSelect } from "./LeaseSelect";
import { ObligationSelectionList } from "./ObligationSelectionList";
import { PayRentHeader } from "./PayRentHeader";
import { PayRentMethodBar, type RentPaymentMethod } from "./PayRentMethodBar";
import { PayRentReviewCard } from "./PayRentReviewCard";
import { PayRentSubmittedCard } from "./PayRentSubmittedCard";
import { SelectedMonthsSummary } from "./SelectedMonthsSummary";

interface Props {
  leases: RenterLeaseSummaryDto[];
  activeLeaseId: string;
  onLeaseChange: (leaseId: string) => void;
}

/** Mounted with `key={activeLeaseId}`: every lease change resets the selection and the idempotency key. */
export function PayRentFlow({ leases, activeLeaseId, onLeaseChange }: Props) {
  const t = useTranslations("renter.payments.payRentLive");
  const locale = useLocale() as AppLocale;
  const obligationsQ = useRenterLeaseObligationsQuery(activeLeaseId);
  const initiateMutation = useInitiateRenterPaymentMutation();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [customAmount, setCustomAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<RentPaymentMethod>("mtn_momo");
  const [referenceNumber, setReferenceNumber] = useState("");
  const [step, setStep] = useState<"select" | "review" | "submitted">("select");
  const [idempotencyKey, setIdempotencyKey] = useState<string>(() => generatePaymentIdempotencyKey());
  const [submitted, setSubmitted] = useState<InitiateRenterPaymentResultDto["payment"] | null>(null);

  const obligations = useMemo(() => obligationsQ.data?.obligations ?? [], [obligationsQ.data?.obligations]);
  const allowInstallments = obligationsQ.data?.lease.allowInstallments ?? false;
  const evaluation = useMemo(
    () => evaluateRentMonthSelection(obligations, selectedIds, allowInstallments, customAmount),
    [obligations, selectedIds, allowInstallments, customAmount],
  );

  const rotateKey = () => setIdempotencyKey(generatePaymentIdempotencyKey());
  const applySelection = (next: string[]) => {
    setSelectedIds(next);
    if (next.length !== 1) setCustomAmount("");
    rotateKey();
  };
  const toggleMonth = (id: string) => {
    const next = selectedIds.includes(id)
      ? removeObligationId(selectedIds, id)
      : addUniqueObligationId(selectedIds, id, obligations);
    if (next !== selectedIds) applySelection(next);
  };
  const removeMonth = (id: string) => applySelection(removeObligationId(selectedIds, id));

  const handleSubmit = () => {
    if (evaluation.validationError) return;
    initiateMutation.mutate(
      {
        leaseId: activeLeaseId,
        obligationIds: evaluation.selected.map((o) => o.id),
        amount: evaluation.effectiveAmount,
        paymentMethod,
        ...(referenceNumber.trim() ? { referenceNumber: referenceNumber.trim() } : {}),
        idempotencyKey,
      },
      {
        onSuccess: (data) => { setSubmitted(data.payment); setStep("submitted"); toast.success(t("submitSuccess")); },
        onError: (err: unknown) => toast.error(err instanceof Error ? err.message : t("submitError")),
      },
    );
  };

  if (obligationsQ.isLoading) return <SectionLoading message={t("loading")} />;
  if (obligationsQ.isError) return <SectionError message={t("loadError")} onRetry={() => void obligationsQ.refetch()} />;

  return (
    <div className="min-h-0 flex-1 space-y-6 overflow-y-auto bg-surface/30 p-4 pb-20 sm:p-8">
      <PayRentHeader leaseId={activeLeaseId} />
      {leases.length > 1 && step === "select" ? (
        <LeaseSelect label={t("leaseAria")} leases={leases} value={activeLeaseId} onChange={onLeaseChange} />
      ) : null}
      {step === "submitted" && submitted ? (
        <PayRentSubmittedCard payment={submitted} />
      ) : step === "review" ? (
        <PayRentReviewCard selected={evaluation.selected} effectiveAmount={evaluation.effectiveAmount} paymentMethod={paymentMethod} referenceNumber={referenceNumber} verifiedDestination={obligationsQ.data?.verifiedDestination ?? null} isSubmitting={initiateMutation.isPending} onBack={() => setStep("select")} onConfirm={handleSubmit} />
      ) : (
        <div className="space-y-4">
          <div className="border border-line bg-surface/50 p-3 text-sm text-body">
            {t("instructionsPrefix")} <strong>{t("instructionsStrong")}</strong> {allowInstallments ? t("installmentsEnabled") : t("installmentsDisabled")}
          </div>
          <ObligationSelectionList obligations={obligations} selectedIds={selectedIds} onToggle={toggleMonth} />
          <SelectedMonthsSummary selected={evaluation.selected} effectiveAmount={evaluation.effectiveAmount} validationError={evaluation.validationError} onRemove={removeMonth} />
          {evaluation.canUsePartial ? (
            <div className="space-y-1 border border-line bg-white p-4">
              <label className="text-sm font-semibold text-ink">{t("partialLabel", { max: formatRwfLocalized(evaluation.requiredFullTotal, locale) })}</label>
              <input type="text" inputMode="numeric" placeholder={String(evaluation.requiredFullTotal)} value={customAmount} onChange={(e) => { setCustomAmount(e.target.value); rotateKey(); }} className="w-full max-w-xs border border-line px-3 py-2 text-sm" />
            </div>
          ) : null}
          <PayRentMethodBar paymentMethod={paymentMethod} referenceNumber={referenceNumber} selectedCount={evaluation.selected.length} effectiveAmount={evaluation.effectiveAmount} validationError={evaluation.validationError} onMethodChange={(m) => { setPaymentMethod(m); rotateKey(); }} onReferenceChange={(r) => { setReferenceNumber(r); rotateKey(); }} onReview={() => setStep("review")} />
        </div>
      )}
    </div>
  );
}
