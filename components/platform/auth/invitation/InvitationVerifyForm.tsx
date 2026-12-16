import { MailCheck } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { OtpCodeInput } from "@/components/platform/auth/OtpCodeInput";

interface InvitationVerifyFormProps {
  code: string;
  isBusy: boolean;
  isVerifying: boolean;
  isResending: boolean;
  resendSeconds: number;
  requireExplicitConsent?: boolean;
  consentChecked?: boolean;
  onConsentChange?: (checked: boolean) => void;
  onCodeChange: (value: string) => void;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
  onResend: () => void;
}

export function InvitationVerifyForm({
  code,
  isBusy,
  isVerifying,
  isResending,
  resendSeconds,
  requireExplicitConsent = false,
  consentChecked = false,
  onConsentChange,
  onCodeChange,
  onSubmit,
  onResend,
}: InvitationVerifyFormProps) {
  const t = useTranslations("auth.invitationActivation");

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <OtpCodeInput
        value={code}
        onChange={onCodeChange}
        label={t("codeLabel")}
        disabled={isBusy}
      />

      <p className="text-xs leading-relaxed text-body">{t("codeExpiryNote")}</p>

      {requireExplicitConsent && (
        <label className="flex cursor-pointer items-start gap-2.5 border border-line bg-surface/50 p-3 text-xs leading-relaxed text-ink">
          <input
            type="checkbox"
            checked={consentChecked}
            disabled={isBusy}
            onChange={(event) => onConsentChange?.(event.target.checked)}
            className="mt-0.5 size-4 shrink-0 accent-ink"
          />
          <span>{t("consentCheckboxLabel")}</span>
        </label>
      )}

      <Button
        type="submit"
        disabled={isBusy}
        className="h-10 w-full cursor-pointer rounded-none bg-ink text-white hover:bg-black disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isVerifying
          ? t("verifying")
          : t(requireExplicitConsent ? "verifyAndConsent" : "verify")}
      </Button>

      <div className="flex items-center justify-center border-t border-line pt-4 text-xs sm:text-sm">
        <button
          type="button"
          disabled={isBusy || resendSeconds > 0}
          onClick={onResend}
          className="inline-flex cursor-pointer items-center gap-1.5 font-medium text-brand-blue underline disabled:cursor-not-allowed disabled:opacity-50"
        >
          <MailCheck aria-hidden="true" className="size-4" />
          {isResending
            ? t("resending")
            : resendSeconds > 0
              ? t("resendWait", { seconds: resendSeconds })
              : t("resend")}
        </button>
      </div>
    </form>
  );
}
