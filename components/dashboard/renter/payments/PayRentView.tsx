"use client";

import { useMemo, useState } from "react";
import { useLocale } from "next-intl";
import toast from "react-hot-toast";
import SectionError from "@/components/shared/SectionError";
import SectionLoading from "@/components/shared/SectionLoading";
import {
  useInitiateRenterPaymentMutation,
  useRenterLeaseObligationsQuery,
  useRenterLeasesQuery,
} from "@/hooks/query/renter-payments.hooks";
import type { AppLocale } from "@/i18n/config";
import { formatRwfLocalized } from "@/i18n/formatting";
import type { InitiateRenterPaymentResultDto } from "@/lib/api/renter-payments.api";
import { evaluateRentMonthSelection, generatePaymentIdempotencyKey } from "@/utils/rent-month-selection";
import { ObligationSelectionList } from "./ObligationSelectionList";
import { PayRentHeader } from "./PayRentHeader";
import { PayRentMethodBar, type RentPaymentMethod } from "./PayRentMethodBar";
import { PayRentReviewCard } from "./PayRentReviewCard";
import { PayRentSubmittedCard } from "./PayRentSubmittedCard";

export function PayRentView() {
  const locale = useLocale() as AppLocale;
  const leasesQ = useRenterLeasesQuery();
  const leases = leasesQ.data ?? [];
  const [leaseIdOverride, setLeaseIdOverride] = useState<string | null>(null);
  const activeLeaseId = leaseIdOverride ?? leases[0]?.id ?? null;

  const obligationsQ = useRenterLeaseObligationsQuery(activeLeaseId);
  const initiateMutation = useInitiateRenterPaymentMutation();

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [customAmount, setCustomAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<RentPaymentMethod>("mtn_momo");
  const [referenceNumber, setReferenceNumber] = useState("");
  const [step, setStep] = useState<"select" | "review" | "submitted">("select");
  const [idempotencyKey, setIdempotencyKey] = useState<string>(() => generatePaymentIdempotencyKey());
  const [submitted, setSubmitted] = useState<InitiateRenterPaymentResultDto["payment"] | null>(null);

  const obligations = obligationsQ.data?.obligations ?? [];
  const allowInstallments = obligationsQ.data?.lease.allowInstallments ?? false;
  const evaluation = useMemo(
    () => evaluateRentMonthSelection(obligations, selectedIds, allowInstallments, customAmount),
    [obligations, selectedIds, allowInstallments, customAmount],
  );

  const toggleMonth = (id: string) => {
    setSelectedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      if (next.length !== 1) setCustomAmount("");
      return next;
    });
    setIdempotencyKey(generatePaymentIdempotencyKey());
  };

  const handleSubmit = () => {
    if (!activeLeaseId || evaluation.validationError) return;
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
        onSuccess: (data) => {
          setSubmitted(data.payment);
          setStep("submitted");
          toast.success("Payment request submitted (Pending confirmation).");
        },
        onError: (err: unknown) => toast.error(err instanceof Error ? err.message : "Could not initiate payment."),
      },
    );
  };

  if (leasesQ.isLoading || obligationsQ.isLoading) return <SectionLoading message="Loading rent obligations..." />;
  if (leasesQ.isError || obligationsQ.isError) return <SectionError message="Could not load rent obligations." onRetry={() => { void leasesQ.refetch(); void obligationsQ.refetch(); }} />;

  return (
    <div className="min-h-0 flex-1 space-y-6 overflow-y-auto bg-surface/30 p-4 pb-20 sm:p-8">
      <PayRentHeader />
      {leases.length > 1 && step === "select" ? (
        <select value={activeLeaseId ?? ""} onChange={(e) => { setLeaseIdOverride(e.target.value); setSelectedIds([]); setCustomAmount(""); }} className="w-full max-w-md border border-line bg-white px-3 py-2 text-sm">
          {leases.map((l) => <option key={l.id} value={l.id}>{l.property?.title ?? l.id} ({l.status})</option>)}
        </select>
      ) : null}

      {leases.length === 0 ? (
        <div className="border border-line bg-white p-6 text-sm text-body">No eligible leases found for rent payment.</div>
      ) : step === "submitted" && submitted ? (
        <PayRentSubmittedCard payment={submitted} />
      ) : step === "review" ? (
        <PayRentReviewCard selected={evaluation.selected} effectiveAmount={evaluation.effectiveAmount} paymentMethod={paymentMethod} referenceNumber={referenceNumber} verifiedDestination={obligationsQ.data?.verifiedDestination ?? null} isSubmitting={initiateMutation.isPending} onBack={() => setStep("select")} onConfirm={handleSubmit} />
      ) : (
        <div className="space-y-4">
          <div className="border border-line bg-surface/50 p-3 text-xs text-body">
            Select the exact rent months you want to pay. <strong>Multiple selected months must be paid in full.</strong>
            {allowInstallments ? " Partial installments are allowed only when selecting a single month." : " Partial installments are disabled for this lease."}
          </div>
          <ObligationSelectionList obligations={obligations} selectedIds={selectedIds} onToggle={toggleMonth} />
          {evaluation.canUsePartial ? (
            <div className="space-y-1 border border-line bg-white p-4">
              <label className="text-xs font-semibold text-ink">Amount to pay for this month (RWF — optional partial installment up to {formatRwfLocalized(evaluation.requiredFullTotal, locale)})</label>
              <input type="text" inputMode="numeric" placeholder={String(evaluation.requiredFullTotal)} value={customAmount} onChange={(e) => { setCustomAmount(e.target.value); setIdempotencyKey(generatePaymentIdempotencyKey()); }} className="w-full max-w-xs border border-line px-3 py-2 text-sm" />
            </div>
          ) : null}
          <PayRentMethodBar paymentMethod={paymentMethod} referenceNumber={referenceNumber} selectedCount={evaluation.selected.length} effectiveAmount={evaluation.effectiveAmount} validationError={evaluation.validationError} onMethodChange={setPaymentMethod} onReferenceChange={setReferenceNumber} onReview={() => setStep("review")} />
        </div>
      )}
    </div>
  );
}
