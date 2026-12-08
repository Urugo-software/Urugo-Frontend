"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { useTranslations } from "next-intl";
import {
  cancelRegistrationRequest,
  listPendingLandlordRenterInvitationsRequest,
} from "@/api/registration.api";
import {
  useCancelPendingRenterRegistration,
  useRemoveLandlordRenter,
} from "@/hooks/query/landlord-renters.hooks";
import { landlordRenterKeys } from "@/services/landlord-renters.service";
import type { LandlordRenterView } from "@/types/landlord-renter";
import { extractApiErrorMessage } from "@/utils/rental-debt";

export type DirectoryAction = {
  renter: LandlordRenterView;
  kind: "remove" | "cancelRegistration";
};

export function useLandlordDirectoryActions() {
  const t = useTranslations("landlord.renters");
  const queryClient = useQueryClient();
  const removeRenter = useRemoveLandlordRenter();
  const cancelReg = useCancelPendingRenterRegistration();
  const [pendingAction, setPendingAction] = useState<DirectoryAction | null>(null);
  const [cancellingInviteId, setCancellingInviteId] = useState<string | null>(null);

  const pendingInvitationsQuery = useQuery({
    queryKey: ["landlord-pending-invitations"],
    queryFn: async () =>
      (await listPendingLandlordRenterInvitationsRequest()).data.data.invitations,
    staleTime: 20_000,
  });

  const isSubmitting = removeRenter.isPending || cancelReg.isPending;
  const isRemove = pendingAction?.kind === "remove";

  async function confirmDirectoryAction() {
    if (!pendingAction) return;
    try {
      if (isRemove) {
        await removeRenter.mutateAsync(pendingAction.renter.id);
        toast.success(t("removal.success", { name: pendingAction.renter.name }));
      } else {
        await cancelReg.mutateAsync(pendingAction.renter.id);
        toast.success(t("detail.cancelSuccess"));
      }
      setPendingAction(null);
    } catch (error) {
      toast.error(
        extractApiErrorMessage(
          error,
          t(isRemove ? "removal.failed" : "detail.cancelFailed"),
        ),
      );
    }
  }

  async function cancelPendingInvitation(requestId: string) {
    setCancellingInviteId(requestId);
    try {
      await cancelRegistrationRequest(requestId);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["landlord-pending-invitations"] }),
        queryClient.invalidateQueries({ queryKey: landlordRenterKeys.all }),
      ]);
      toast.success(t("onboarding.pendingList.toastCancelled"));
    } catch (error) {
      toast.error(extractApiErrorMessage(error, t("onboarding.pendingList.cancelFailed")));
    } finally {
      setCancellingInviteId(null);
    }
  }

  return {
    pendingInvitations: pendingInvitationsQuery.data ?? [],
    cancellingInviteId,
    pendingAction,
    setPendingAction,
    isSubmitting,
    isRemove,
    confirmDirectoryAction,
    cancelPendingInvitation,
  };
}
