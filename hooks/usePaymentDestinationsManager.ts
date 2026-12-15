"use client";

import { useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import toast from "react-hot-toast";
import type {
  CreatePaymentDestinationPayload,
  LandlordPaymentDestinationDto,
  UpdatePaymentDestinationPayload,
} from "@/api/landlord-payment-destinations.api";
import {
  useActivatePaymentDestination,
  useCreatePaymentDestination,
  useDeactivatePaymentDestination,
  useLandlordPaymentDestinations,
  useResendPaymentDestinationOtp,
  useRevokePaymentDestination,
  useUpdatePaymentDestination,
  useVerifyPaymentDestination,
} from "@/hooks/query/landlord-payment-destinations.hooks";
import {
  extractDestinationApiError,
  getResendCooldownSeconds,
  isChallengeExpired,
} from "@/utils/payment-destinations";

export function usePaymentDestinationsManager(onSave?: () => void) {
  const t = useTranslations("landlord.settings.payouts");
  const query = useLandlordPaymentDestinations();
  const createMutation = useCreatePaymentDestination();
  const updateMutation = useUpdatePaymentDestination();
  const verifyMutation = useVerifyPaymentDestination();
  const resendMutation = useResendPaymentDestinationOtp();
  const activateMutation = useActivatePaymentDestination();
  const deactivateMutation = useDeactivatePaymentDestination();
  const revokeMutation = useRevokePaymentDestination();

  const [addOpen, setAddOpen] = useState(false);
  const [editing, setEditing] = useState<LandlordPaymentDestinationDto | null>(null);
  const [verifyingId, setVerifyingId] = useState<string | null>(null);
  const [verifySnapshot, setVerifySnapshot] = useState<LandlordPaymentDestinationDto | null>(null);
  const [verifyError, setVerifyError] = useState<string | null>(null);
  const [remainingAttemptsOverride, setRemainingAttemptsOverride] = useState<number | null>(null);
  const [cooldownOverrideUntil, setCooldownOverrideUntil] = useState<number | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());

  const destinations = useMemo(() => query.data ?? [], [query.data]);
  const verifying = useMemo(() => {
    if (!verifyingId) return null;
    return destinations.find((d) => d.id === verifyingId) ?? verifySnapshot;
  }, [destinations, verifyingId, verifySnapshot]);

  useEffect(() => {
    if (!verifyingId) return;
    const id = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(id);
  }, [verifyingId]);

  const resendCooldownSeconds = useMemo(() => {
    const challengeCooldown = getResendCooldownSeconds(
      verifying?.activeChallenge?.resendNotBefore,
      nowMs,
    );
    const overrideCooldown =
      cooldownOverrideUntil && cooldownOverrideUntil > nowMs
        ? Math.ceil((cooldownOverrideUntil - nowMs) / 1000)
        : 0;
    return Math.max(challengeCooldown, overrideCooldown);
  }, [verifying, cooldownOverrideUntil, nowMs]);

  const challengeExpired = useMemo(
    () => isChallengeExpired(verifying?.activeChallenge?.expiresAt, nowMs),
    [verifying, nowMs],
  );

  const remainingAttempts =
    remainingAttemptsOverride ?? verifying?.activeChallenge?.remainingAttempts ?? null;

  function openVerify(dest: LandlordPaymentDestinationDto) {
    setVerifyingId(dest.id);
    setVerifySnapshot(dest);
    setVerifyError(null);
    setRemainingAttemptsOverride(null);
    setCooldownOverrideUntil(null);
    setNowMs(Date.now());
  }

  function closeVerify() {
    setVerifyingId(null);
    setVerifySnapshot(null);
    setVerifyError(null);
    setRemainingAttemptsOverride(null);
    setCooldownOverrideUntil(null);
  }

  function formatDestinationError(
    parsed: ReturnType<typeof extractDestinationApiError>,
    fallbackKey: "generic" | "otpInvalid" = "generic",
  ): string {
    if (parsed.code === "OTP_EXPIRED") return t("errors.otpExpired");
    if (parsed.code === "OTP_ATTEMPTS_EXHAUSTED") return t("errors.otpExhausted");
    if (parsed.code === "OTP_INVALID") return t("errors.otpInvalid");
    if (parsed.code === "OTP_RESEND_COOLDOWN" && parsed.retryAfterSeconds) {
      return t("errors.cooldown", { seconds: parsed.retryAfterSeconds });
    }
    if (parsed.code === "OTP_RATE_LIMITED" || parsed.status === 429) {
      return parsed.retryAfterSeconds
        ? t("errors.rateLimitedRetry", { seconds: parsed.retryAfterSeconds })
        : t("errors.rateLimited");
    }
    if (parsed.code === "DUPLICATE_DESTINATION") return t("errors.duplicateDestination");
    if (parsed.status === 401) return t("errors.unauthorized");
    if (parsed.status === 403) return t("errors.forbidden");
    return parsed.message || t(`errors.${fallbackKey}`);
  }

  async function handleCreate(payload: CreatePaymentDestinationPayload): Promise<string | null> {
    try {
      const created = await createMutation.mutateAsync(payload);
      setAddOpen(false);
      toast.success(t("toastCreated"));
      openVerify(created);
      onSave?.();
      return null;
    } catch (error) {
      return formatDestinationError(extractDestinationApiError(error));
    }
  }

  async function handleUpdate(
    id: string,
    payload: UpdatePaymentDestinationPayload,
  ): Promise<string | null> {
    try {
      await updateMutation.mutateAsync({ id, payload });
      setEditing(null);
      toast.success(t("toastUpdated"));
      onSave?.();
      return null;
    } catch (error) {
      return formatDestinationError(extractDestinationApiError(error));
    }
  }

  async function handleVerify(code: string): Promise<void> {
    if (!verifying) return;
    setVerifyError(null);
    try {
      await verifyMutation.mutateAsync({ id: verifying.id, code });
      closeVerify();
      toast.success(t("toastVerified"));
      onSave?.();
    } catch (error) {
      const parsed = extractDestinationApiError(error);
      if (parsed.remainingAttempts !== null) {
        setRemainingAttemptsOverride(parsed.remainingAttempts);
      }
      if (parsed.retryAfterSeconds) {
        setCooldownOverrideUntil(Date.now() + parsed.retryAfterSeconds * 1000);
      }
      setVerifyError(formatDestinationError(parsed, "otpInvalid"));
    }
  }

  async function handleResend(): Promise<void> {
    if (!verifying) return;
    setVerifyError(null);
    try {
      const updated = await resendMutation.mutateAsync(verifying.id);
      setVerifySnapshot(updated);
      setRemainingAttemptsOverride(updated.activeChallenge?.remainingAttempts ?? null);
      setCooldownOverrideUntil(null);
      setNowMs(Date.now());
      toast.success(t("toastResent"));
    } catch (error) {
      const parsed = extractDestinationApiError(error);
      if (parsed.retryAfterSeconds) {
        setCooldownOverrideUntil(Date.now() + parsed.retryAfterSeconds * 1000);
      }
      setVerifyError(formatDestinationError(parsed));
    }
  }

  async function runLifecycleAction(
    id: string,
    action: "default" | "activate" | "deactivate" | "revoke",
  ) {
    setBusyId(id);
    try {
      if (action === "default") {
        await updateMutation.mutateAsync({ id, payload: { isDefault: true } });
        toast.success(t("toastDefaultSet"));
      } else if (action === "activate") {
        await activateMutation.mutateAsync(id);
        toast.success(t("toastActivated"));
      } else if (action === "deactivate") {
        await deactivateMutation.mutateAsync({ id });
        toast.success(t("toastDeactivated"));
      } else {
        await revokeMutation.mutateAsync({ id });
        toast.success(t("toastRevoked"));
      }
      onSave?.();
    } catch (error) {
      toast.error(formatDestinationError(extractDestinationApiError(error)));
    } finally {
      setBusyId(null);
    }
  }

  return {
    destinations,
    isLoading: query.isLoading,
    isError: query.isError,
    refetch: query.refetch,
    addOpen,
    setAddOpen,
    editing,
    setEditing,
    verifying,
    openVerify,
    closeVerify,
    verifyError,
    remainingAttempts,
    resendCooldownSeconds,
    challengeExpired,
    busyId,
    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,
    isVerifying: verifyMutation.isPending,
    isResending: resendMutation.isPending,
    handleCreate,
    handleUpdate,
    handleVerify,
    handleResend,
    runLifecycleAction,
  };
}
