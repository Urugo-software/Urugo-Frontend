"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { useTranslations } from "next-intl";
import { useUpdateLandlordLeaseStatus } from "@/hooks/query/landlord-leases.hooks";
import {
  useCancelPendingRenterRegistration,
  useRemoveLandlordRenter,
} from "@/hooks/query/landlord-renters.hooks";
import type { LandlordRenterLease, LandlordRenterView } from "@/types/landlord-renter";
import { extractApiErrorMessage } from "@/utils/rental-debt";

export type RenterModalAction = "cancelRegistration" | "removeRenter" | null;
export type PendingLeaseAction = { lease: LandlordRenterLease; kind: "activate" | "cancel" };

export function useRenterDetailActions(renter: LandlordRenterView | undefined) {
  const router = useRouter();
  const t = useTranslations("landlord.renters");
  const cancelReg = useCancelPendingRenterRegistration();
  const removeRenter = useRemoveLandlordRenter();
  const updateLease = useUpdateLandlordLeaseStatus();
  const [renterModal, setRenterModal] = useState<RenterModalAction>(null);
  const [leaseAction, setLeaseAction] = useState<PendingLeaseAction | null>(null);

  const isRemoveModal = renterModal === "removeRenter";
  const isRenterSubmitting = cancelReg.isPending || removeRenter.isPending;

  async function confirmRenterAction() {
    if (!renter || !renterModal) return;
    try {
      if (renterModal === "removeRenter") {
        await removeRenter.mutateAsync(renter.id);
        toast.success(t("removal.success", { name: renter.name }));
      } else {
        await cancelReg.mutateAsync(renter.id);
        toast.success(t("detail.cancelSuccess"));
      }
      setRenterModal(null);
      router.push("/landlord/renters");
    } catch (error) {
      toast.error(
        extractApiErrorMessage(
          error,
          t(isRemoveModal ? "removal.failed" : "detail.cancelFailed"),
        ),
      );
    }
  }

  async function confirmLeaseAction() {
    if (!leaseAction) return;
    const isActivate = leaseAction.kind === "activate";
    try {
      await updateLease.mutateAsync({
        leaseId: leaseAction.lease.id,
        status: isActivate ? "ACTIVE" : "INACTIVE",
        notes: isActivate
          ? "Pending lease activated by landlord"
          : "Pending lease cancelled by landlord",
      });
      toast.success(
        t(isActivate ? "detail.leases.activateLeaseSuccess" : "detail.leases.cancelLeaseSuccess"),
      );
      setLeaseAction(null);
    } catch (error) {
      toast.error(
        extractApiErrorMessage(
          error,
          t(isActivate ? "detail.leases.activateLeaseFailed" : "detail.leases.cancelLeaseFailed"),
        ),
      );
    }
  }

  return {
    renterModal,
    setRenterModal,
    leaseAction,
    setLeaseAction,
    isRemoveModal,
    isRenterSubmitting,
    isCancellingReg: cancelReg.isPending,
    isRemovingRenter: removeRenter.isPending,
    isUpdatingLease: updateLease.isPending,
    confirmRenterAction,
    confirmLeaseAction,
  };
}
