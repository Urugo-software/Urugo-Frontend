"use client";

import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import { ObligationSelectionList } from "@/components/dashboard/renter/payments/ObligationSelectionList";
import { ModalDialog } from "@/components/shared/ModalDialog";
import { Button } from "@/components/ui/button";
import { useLandlordLeases } from "@/hooks/query/landlord-leases.hooks";
import { useLandlordLeaseObligations, useRecordOfflinePaymentMutation } from "@/hooks/query/landlord-payments.hooks";
import { evaluateRentMonthSelection, generatePaymentIdempotencyKey } from "@/utils/rent-month-selection";
import { OfflinePaymentFormFields, type OfflinePaymentMethod } from "./OfflinePaymentFormFields";

interface Props {
  open: boolean;
  onClose: () => void;
  fixedLease?: { id: string; label: string };
}

export function RecordOfflinePaymentModal({ open, onClose, fixedLease }: Props) {
  const leasesQ = useLandlordLeases({ page: 1, limit: 50 }, open && !fixedLease);
  const leases = leasesQ.data?.leases ?? [];
  const [leaseOverride, setLeaseOverride] = useState("");
  const activeLeaseId = fixedLease?.id ?? (leaseOverride || leases[0]?.id || "");
  const obligationsQ = useLandlordLeaseObligations(activeLeaseId, open && Boolean(activeLeaseId));
  const recordMutation = useRecordOfflinePaymentMutation();

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [customAmount, setCustomAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<OfflinePaymentMethod>("cash");
  const [paidDate, setPaidDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [transactionId, setTransactionId] = useState("");
  const [notes, setNotes] = useState("");
  const [idempotencyKey, setIdempotencyKey] = useState(() => `off-${generatePaymentIdempotencyKey()}`);
  const [serverError, setServerError] = useState<string | null>(null);

  const obligations = obligationsQ.data?.obligations ?? [];
  const allowInstallments = obligationsQ.data?.lease.allowInstallments ?? false;
  const evaluation = useMemo(
    () => evaluateRentMonthSelection(obligations, selectedIds, allowInstallments, customAmount),
    [obligations, selectedIds, allowInstallments, customAmount],
  );

  const resetForm = () => {
    setSelectedIds([]); setCustomAmount(""); setTransactionId(""); setNotes(""); setServerError(null);
    setIdempotencyKey(`off-${generatePaymentIdempotencyKey()}`);
  };

  const toggleMonth = (id: string) => {
    setSelectedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      if (next.length !== 1) setCustomAmount("");
      return next;
    });
    setServerError(null);
    setIdempotencyKey(`off-${generatePaymentIdempotencyKey()}`);
  };

  const handleSubmit = () => {
    if (!activeLeaseId || evaluation.validationError || recordMutation.isPending) return;
    setServerError(null);
    recordMutation.mutate(
      {
        leaseId: activeLeaseId,
        obligationIds: evaluation.selected.map((o) => o.id),
        amount: evaluation.effectiveAmount,
        paymentType: "MONTHLY_RENT",
        paymentMethod,
        paidDate,
        ...(transactionId.trim() ? { transactionId: transactionId.trim() } : {}),
        ...(notes.trim() ? { notes: notes.trim() } : {}),
        idempotencyKey,
      },
      {
        onSuccess: () => { toast.success("Offline rent payment recorded and allocated."); resetForm(); onClose(); },
        onError: (err: unknown) => {
          const msg = err instanceof Error ? err.message : "Could not record offline payment.";
          setServerError(msg); toast.error(msg);
        },
      },
    );
  };

  return (
    <ModalDialog
      open={open}
      onClose={() => { if (!recordMutation.isPending) { resetForm(); onClose(); } }}
      title="Record Offline Rent Payment"
      description={fixedLease ? fixedLease.label : "Select a tenancy and the exact rent months settled."}
      footer={
        <>
          <Button type="button" variant="outline" disabled={recordMutation.isPending} onClick={() => { resetForm(); onClose(); }} className="rounded-none">Cancel</Button>
          <Button type="button" disabled={Boolean(evaluation.validationError) || !activeLeaseId || recordMutation.isPending} onClick={handleSubmit} className="rounded-none">
            {recordMutation.isPending ? "Recording..." : "Record Payment"}
          </Button>
        </>
      }
    >
      <div className="max-h-[65vh] space-y-4 overflow-y-auto pr-1">
        {serverError ? <div role="alert" className="border border-rose-200 bg-rose-50 p-2.5 text-xs text-rose-800">{serverError}</div> : null}
        {!fixedLease ? (
          <select value={activeLeaseId} disabled={recordMutation.isPending} onChange={(e) => { setLeaseOverride(e.target.value); setSelectedIds([]); setCustomAmount(""); setIdempotencyKey(`off-${generatePaymentIdempotencyKey()}`); }} className="h-9 w-full border border-line bg-white px-2.5 text-sm">
            {leases.map((l) => <option key={l.id} value={l.id}>{l.renter.name} — {l.property.title} ({l.status})</option>)}
          </select>
        ) : null}
        {obligationsQ.isLoading ? <p className="text-xs text-body">Loading rent obligations...</p> : <ObligationSelectionList obligations={obligations} selectedIds={selectedIds} onToggle={toggleMonth} />}
        <OfflinePaymentFormFields
          canUsePartial={evaluation.canUsePartial} requiredFullTotal={evaluation.requiredFullTotal} effectiveAmount={evaluation.effectiveAmount}
          selectedCount={evaluation.selected.length} validationError={evaluation.validationError} customAmount={customAmount}
          paymentMethod={paymentMethod} paidDate={paidDate} transactionId={transactionId} notes={notes} disabled={recordMutation.isPending}
          onCustomAmountChange={(v) => { setCustomAmount(v); setIdempotencyKey(`off-${generatePaymentIdempotencyKey()}`); }}
          onMethodChange={setPaymentMethod} onPaidDateChange={setPaidDate} onTransactionIdChange={setTransactionId} onNotesChange={setNotes}
        />
      </div>
    </ModalDialog>
  );
}
