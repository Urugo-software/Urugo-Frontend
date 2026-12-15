"use client";

import { useState } from "react";
import { ShieldAlert } from "lucide-react";
import { useTranslations } from "next-intl";
import type { LandlordPaymentDestinationDto } from "@/api/landlord-payment-destinations.api";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { DestinationModalShell } from "./DestinationModalShell";

interface VerifyDestinationModalProps {
  destination: LandlordPaymentDestinationDto;
  error: string | null;
  remainingAttempts: number | null;
  resendCooldownSeconds: number;
  challengeExpired: boolean;
  isVerifying: boolean;
  isResending: boolean;
  onClose: () => void;
  onVerify: (code: string) => Promise<void>;
  onResend: () => Promise<void>;
}

export function VerifyDestinationModal({
  destination,
  error,
  remainingAttempts,
  resendCooldownSeconds,
  challengeExpired,
  isVerifying,
  isResending,
  onClose,
  onVerify,
  onResend,
}: VerifyDestinationModalProps) {
  const t = useTranslations("landlord.settings.payouts");
  const [code, setCode] = useState("");
  const [localError, setLocalError] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const cleaned = code.trim();
    if (!/^\d{6}$/.test(cleaned)) {
      setLocalError(t("validation.otpFormat"));
      return;
    }
    setLocalError(null);
    await onVerify(cleaned);
  };

  return (
    <DestinationModalShell
      title={t("verifyModal.title")}
      subtitle={t("verifyModal.subtitle", { phone: destination.maskedPhone })}
      closeLabel={t("actions.close")}
      onClose={onClose}
    >
      <div className="mt-4 flex items-start gap-2.5 border border-amber-200 bg-amber-50/70 p-3 text-xs leading-relaxed text-amber-900">
        <ShieldAlert className="mt-0.5 size-4 shrink-0 text-amber-700" />
        <span>{t("verifyModal.controlOnlyNote")}</span>
      </div>

      <form noValidate onSubmit={handleSubmit} className="mt-4 space-y-4">
        <Field>
          <FieldLabel htmlFor="otp-code" className="text-[13px] font-semibold text-ink">{t("verifyModal.codeLabel")}</FieldLabel>
          <Input
            id="otp-code"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            placeholder="123456"
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
            className="h-12 rounded-none bg-white text-center font-mono text-lg tracking-[0.35em]"
          />
          <FieldError>{localError ?? undefined}</FieldError>
        </Field>

        {challengeExpired && (
          <p className="border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-900">{t("errors.otpExpired")}</p>
        )}
        {error && <p className="border border-rose-200 bg-rose-50 p-3 text-xs leading-relaxed text-rose-800">{error}</p>}
        {remainingAttempts !== null && (
          <p className="text-xs text-body">{t("verifyModal.attemptsRemaining", { count: remainingAttempts })}</p>
        )}

        <div className="flex flex-col gap-3 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={isResending || resendCooldownSeconds > 0}
            onClick={() => void onResend()}
            className="h-9 w-full cursor-pointer rounded-none px-2 text-xs font-semibold sm:w-auto"
          >
            {resendCooldownSeconds > 0
              ? t("verifyModal.resendIn", { seconds: resendCooldownSeconds })
              : isResending
                ? t("verifyModal.resending")
                : t("verifyModal.resendBtn")}
          </Button>
          <div className="flex flex-col-reverse gap-2 sm:flex-row">
            <Button type="button" variant="outline" onClick={onClose} className="h-10 w-full cursor-pointer rounded-none sm:w-auto">
              {t("actions.cancel")}
            </Button>
            <Button type="submit" disabled={isVerifying || challengeExpired} className="h-10 w-full cursor-pointer rounded-none sm:w-auto">
              {isVerifying ? t("verifyModal.verifying") : t("verifyModal.verifyBtn")}
            </Button>
          </div>
        </div>
      </form>
    </DestinationModalShell>
  );
}
