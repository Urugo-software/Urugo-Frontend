import { useMutation, useQueryClient } from "@tanstack/react-query";
import type {
  LandlordManualRenterResult,
  LandlordRenterInvitationResult,
} from "@/mappers/registration.mapper";
import { landlordRenterKeys } from "@/services/landlord-renters.service";
import {
  activateRenterInvitation,
  registerLandlordRenterManually,
  resendRenterInvitation,
  startAdminRenterInvitation,
  startLandlordRenterInvitation,
  verifyRenterInvitation,
  type RenterInvitationQueued,
} from "@/services/registration.service";
import type { LandlordRenterInvitationError } from "@/utils/renter-invitation";

export function useStartLandlordRenterInvitation() {
  return useMutation<
    LandlordRenterInvitationResult,
    LandlordRenterInvitationError | Error,
    {
      identity: { name: string; email: string; phoneNumber: string; nationalId: string };
      idempotencyKey: string;
    }
  >({ mutationFn: startLandlordRenterInvitation });
}

export function useRegisterLandlordRenterManually() {
  const queryClient = useQueryClient();
  return useMutation<
    LandlordManualRenterResult,
    LandlordRenterInvitationError | Error,
    {
      identity: { name: string; email: string; phoneNumber: string; nationalId: string };
      idempotencyKey: string;
    }
  >({
    mutationFn: registerLandlordRenterManually,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: landlordRenterKeys.all });
    },
  });
}

export function useStartAdminRenterInvitation() {
  return useMutation<RenterInvitationQueued, Error, {
    identity: { name: string; email: string; phoneNumber: string; nationalId: string };
    landlordUserId: string;
    idempotencyKey: string;
  }>({ mutationFn: startAdminRenterInvitation });
}

export function useVerifyRenterInvitation() {
  return useMutation<
    { accountMode: "NEW_ACCOUNT" | "EXISTING_ACCOUNT" },
    Error,
    { requestId: string; capabilityToken: string; code: string }
  >({
    mutationFn: verifyRenterInvitation,
  });
}

export function useResendRenterInvitation() {
  return useMutation<void, Error, { requestId: string; capabilityToken: string }>({
    mutationFn: resendRenterInvitation,
  });
}

export function useActivateRenterInvitation() {
  return useMutation<void, Error, {
    requestId: string;
    capabilityToken: string;
    password: string;
    confirmation: string;
  }>({ mutationFn: activateRenterInvitation });
}
