"use client";

import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import { useTranslations } from "next-intl";
import type { LandlordRenterLeaseStatus } from "@/api/landlord-renters.api";
import {
  useExtendLandlordLease,
  useLandlordLease,
  useUpdateLandlordLeaseStatus,
} from "@/hooks/query/landlord-leases.hooks";
import { useLandlordPayments } from "@/hooks/query/landlord-payments.hooks";
import { useLandlordPropertyDetail } from "@/hooks/query/landlord-properties.hooks";
import {
  addMonthsToIsoDate,
  canExtendLeaseStatus,
  getAvailableTenancyTransitions,
  getMinimumExtensionDateIso,
  summarizeLeasePayments,
} from "@/utils/landlord-tenancies";
import { extractApiErrorMessage } from "@/utils/rental-debt";

export function useLandlordTenancyDetail(leaseId: string, fromPropertyId?: string) {
  const t = useTranslations("landlord.tenancies.lifecycle");
  const tExtend = useTranslations("landlord.tenancies.extend");
  const leaseQuery = useLandlordLease(leaseId);
  const paymentsQuery = useLandlordPayments({ leaseId, page: 1, limit: 50 }, Boolean(leaseId));
  const originPropertyQuery = useLandlordPropertyDetail(fromPropertyId ?? "", Boolean(fromPropertyId));
  const updateStatus = useUpdateLandlordLeaseStatus();
  const extendLease = useExtendLandlordLease();

  const [pendingStatus, setPendingStatus] = useState<LandlordRenterLeaseStatus | null>(null);
  const [transitionNotes, setTransitionNotes] = useState("");
  const [isExtendOpen, setIsExtendOpen] = useState(false);
  const [extendEndDate, setExtendEndDate] = useState("");
  const [extendGraceDays, setExtendGraceDays] = useState("");
  const [extendNotes, setExtendNotes] = useState("");

  const lease = leaseQuery.data;
  const payments = useMemo(() => paymentsQuery.data?.payments ?? [], [paymentsQuery.data?.payments]);
  const paymentSummary = useMemo(() => summarizeLeasePayments(payments), [payments]);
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

  return {
    lease,
    payments,
    paymentSummary,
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
    },
  };
}
