"use client";

import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import { useTranslations } from "next-intl";
import type { LandlordPaymentDto } from "@/api/landlord-payments.api";
import type { LandlordRenterLeaseStatus } from "@/api/landlord-renters.api";
import {
  useExtendLandlordLease,
  useLandlordLease,
  useUpdateLandlordLeaseStatus,
} from "@/hooks/query/landlord-leases.hooks";
import {
  useConfirmLandlordPaymentMutation,
  useLandlordLeaseObligations,
  useLandlordPayments,
  useRejectLandlordPaymentMutation,
} from "@/hooks/query/landlord-payments.hooks";
import { useLandlordPropertyDetail } from "@/hooks/query/landlord-properties.hooks";
import {
  addMonthsToIsoDate,
  canExtendLeaseStatus,
  getAvailableTenancyTransitions,
  getMinimumExtensionDateIso,
} from "@/utils/landlord-tenancies";
import { extractApiErrorMessage } from "@/utils/rental-debt";

export function useLandlordTenancyDetail(leaseId: string, fromPropertyId?: string) {
  const t = useTranslations("landlord.tenancies.lifecycle");
  const tExtend = useTranslations("landlord.tenancies.extend");
  const leaseQuery = useLandlordLease(leaseId);
  const paymentsQuery = useLandlordPayments({ leaseId, page: 1, limit: 50 }, Boolean(leaseId));
  const obligationsQuery = useLandlordLeaseObligations(leaseId, Boolean(leaseId));
  const originPropertyQuery = useLandlordPropertyDetail(fromPropertyId ?? "", Boolean(fromPropertyId));
  const updateStatus = useUpdateLandlordLeaseStatus();
  const extendLease = useExtendLandlordLease();
  const confirmPaymentMutation = useConfirmLandlordPaymentMutation();
  const rejectPaymentMutation = useRejectLandlordPaymentMutation();

  const [pendingStatus, setPendingStatus] = useState<LandlordRenterLeaseStatus | null>(null);
  const [transitionNotes, setTransitionNotes] = useState("");
  const [isExtendOpen, setIsExtendOpen] = useState(false);
  const [extendEndDate, setExtendEndDate] = useState("");
  const [extendGraceDays, setExtendGraceDays] = useState("");
  const [extendNotes, setExtendNotes] = useState("");
  const [rejectTarget, setRejectTarget] = useState<LandlordPaymentDto | null>(null);
  const [rejectError, setRejectError] = useState<string | null>(null);
  const [isOfflineOpen, setIsOfflineOpen] = useState(false);

  const lease = leaseQuery.data;
  const payments = useMemo(() => paymentsQuery.data?.payments ?? [], [paymentsQuery.data?.payments]);
  const totalPaymentsCount = paymentsQuery.data?.pagination.total ?? payments.length;
  const authoritativeRemainingBalance = obligationsQuery.data?.summary.totalRemainingBalance ?? 0;
  const availableTransitions = useMemo(
    () => (lease ? getAvailableTenancyTransitions(lease.status) : []),
    [lease],
  );
  const canExtend = lease ? canExtendLeaseStatus(lease.status) : false;
  const minExtendDate = useMemo(
    () => (lease ? getMinimumExtensionDateIso(lease) : ""),
    [lease],
  );

  const openTransition = (nextStatus: LandlordRenterLeaseStatus) => {
    setTransitionNotes("");
    setPendingStatus(nextStatus);
  };

  const closeTransition = () => {
    if (updateStatus.isPending) return;
    setPendingStatus(null);
    setTransitionNotes("");
  };

  const confirmTransition = async () => {
    if (!lease || !pendingStatus) return;
    try {
      await updateStatus.mutateAsync({
        leaseId: lease.id,
        status: pendingStatus,
        notes: transitionNotes.trim() || undefined,
      });
      toast.success(t(`toasts.${pendingStatus}`));
      setPendingStatus(null);
      setTransitionNotes("");
    } catch (error) {
      toast.error(extractApiErrorMessage(error, t("updateFailed")));
    }
  };

  const getPresetBaseIso = () => {
    if (!lease) return new Date().toISOString().slice(0, 10);
    const todayIso = new Date().toISOString().slice(0, 10);
    const currentEndIso = lease.endDate ? lease.endDate.slice(0, 10) : todayIso;
    return currentEndIso > todayIso ? currentEndIso : todayIso;
  };

  const openExtend = () => {
    if (!lease) return;
    setExtendEndDate(addMonthsToIsoDate(getPresetBaseIso(), 6));
    setExtendGraceDays(String(lease.graceDays ?? 0));
    setExtendNotes("");
    setIsExtendOpen(true);
  };

  const closeExtend = () => {
    if (extendLease.isPending) return;
    setIsExtendOpen(false);
  };

  const applyExtendPreset = (months: number) => {
    setExtendEndDate(addMonthsToIsoDate(getPresetBaseIso(), months));
  };

  const confirmExtend = async () => {
    if (!lease || !extendEndDate) return;
    const parsedGrace = extendGraceDays.trim() === "" ? undefined : Number(extendGraceDays);
    if (parsedGrace !== undefined && (!Number.isInteger(parsedGrace) || parsedGrace < 0 || parsedGrace > 365)) {
      toast.error(tExtend("invalidGraceDays"));
      return;
    }
    try {
      await extendLease.mutateAsync({
        leaseId: lease.id,
        payload: {
          endDate: extendEndDate,
          ...(parsedGrace !== undefined ? { graceDays: parsedGrace } : {}),
          ...(extendNotes.trim() ? { notes: extendNotes.trim() } : {}),
          expectedStatus: lease.status,
        },
      });
      toast.success(lease.status === "EXPIRED" ? tExtend("toastReactivated") : tExtend("toastExtended"));
      setIsExtendOpen(false);
      setExtendNotes("");
    } catch (error) {
      toast.error(extractApiErrorMessage(error, tExtend("extendFailed")));
    }
  };

  const handleConfirmPayment = (paymentId: string) => {
    confirmPaymentMutation.mutate(
      { paymentId },
      {
        onSuccess: () => toast.success("Payment confirmed and allocated to rent months."),
        onError: (err: unknown) => toast.error(err instanceof Error ? err.message : "Could not confirm payment."),
      },
    );
  };

  const handleRejectPayment = (paymentId: string, reason: string) => {
    setRejectError(null);
    rejectPaymentMutation.mutate(
      { paymentId, reason },
      {
        onSuccess: () => {
          toast.success("Pending payment marked as failed.");
          setRejectTarget(null);
        },
        onError: (err: unknown) => {
          const msg = err instanceof Error ? err.message : "Could not reject payment.";
          setRejectError(msg);
          toast.error(msg);
        },
      },
    );
  };

  return {
    lease,
    payments,
    totalPaymentsCount,
    obligationsData: obligationsQuery.data,
    isLoadingObligations: obligationsQuery.isLoading,
    isErrorObligations: obligationsQuery.isError,
    refetchObligations: () => {
      void obligationsQuery.refetch();
    },
    authoritativeRemainingBalance,
    isMutatingPayment: confirmPaymentMutation.isPending || rejectPaymentMutation.isPending,
    isRejectingPayment: rejectPaymentMutation.isPending,
    rejectTarget,
    rejectError,
    openRejectPayment: (payment: LandlordPaymentDto) => {
      setRejectError(null);
      setRejectTarget(payment);
    },
    closeRejectPayment: () => {
      setRejectError(null);
      setRejectTarget(null);
    },
    handleConfirmPayment,
    handleRejectPayment,
    isOfflineOpen,
    openOfflineModal: () => setIsOfflineOpen(true),
    closeOfflineModal: () => setIsOfflineOpen(false),
    originProperty: originPropertyQuery.data,
    availableTransitions,
    canExtend,
    pendingStatus,
    transitionNotes,
    setTransitionNotes,
    openTransition,
    closeTransition,
    confirmTransition,
    isUpdatingStatus: updateStatus.isPending,
    isExtendOpen,
    extendEndDate,
    setExtendEndDate,
    extendGraceDays,
    setExtendGraceDays,
    extendNotes,
    setExtendNotes,
    minExtendDate,
    openExtend,
    closeExtend,
    applyExtendPreset,
    confirmExtend,
    isExtending: extendLease.isPending,
    isLoading: leaseQuery.isLoading,
    isError: leaseQuery.isError,
    isLoadingPayments: paymentsQuery.isLoading,
    refetch: () => {
      void leaseQuery.refetch();
      void paymentsQuery.refetch();
      void obligationsQuery.refetch();
    },
  };
}
