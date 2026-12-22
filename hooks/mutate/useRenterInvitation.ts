import { useMutation, useQueryClient } from "@tanstack/react-query";
import type {
  LandlordManualRenterResult,
  LandlordRenterIdLookupResult,
  LandlordRenterInvitationResult,
} from "@/mappers/registration.mapper";
import { landlordRenterKeys } from "@/services/landlord-renters.service";
import {
  confirmRenterEmailLink,
  registerLandlordRenterManually,
  resendRenterInvitation,
  startAdminRenterInvitation,
  startLandlordRenterIdLookup,
  startLandlordRenterInvitation,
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

export function useStartLandlordRenterIdLookup() {
  return useMutation<
    LandlordRenterIdLookupResult,
    LandlordRenterInvitationError | Error,
    { nationalId: string; idempotencyKey: string }
  >({ mutationFn: startLandlordRenterIdLookup, gcTime: 0 });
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

export function useResendRenterInvitation() {
  return useMutation<void, Error, { requestId: string; capabilityToken: string }>({
    mutationFn: resendRenterInvitation,
    gcTime: 0,
  });
}

export function useConfirmRenterEmailLink() {
  return useMutation<void, Error, {
    requestId: string;
    capabilityToken: string;
    accountMode: "NEW_ACCOUNT" | "EXISTING_ACCOUNT";
    confirmed: true;
    identity?: { name: string; email: string; phoneNumber: string; nationalId?: string };
    password?: string;
    confirmation?: string;
  }>({ mutationFn: confirmRenterEmailLink, gcTime: 0 });
}
