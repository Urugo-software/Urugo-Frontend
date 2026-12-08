import { MailCheck, ShieldCheck } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { OtpCodeInput } from "@/components/platform/auth/OtpCodeInput";

interface InvitationVerifyFormProps {
  requestId: string;
  fromLink: boolean;
  code: string;
  isBusy: boolean;
  isVerifying: boolean;
  isResending: boolean;
  resendSeconds: number;
  onCodeChange: (value: string) => void;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
  onResend: () => void;
  onClear: () => void;
}

export function InvitationVerifyForm({
  requestId,
  fromLink,
  code,
  isBusy,
  isVerifying,
  isResending,
  resendSeconds,
  onCodeChange,
  onSubmit,
  onResend,
  onClear,
}: InvitationVerifyFormProps) {
  const t = useTranslations("auth.invitationActivation");

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div className="flex items-start gap-2.5 border border-line bg-surface/60 p-3 text-xs text-body">
        <ShieldCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-emerald-700" />
        <div className="min-w-0 space-y-0.5">
          <p className="font-semibold text-ink">
            {fromLink ? t("linkLoadedBadge") : t("invitationReadyBadge")}
          </p>
          <p className="truncate font-mono text-[11.5px] text-faint">
            {t("referenceSummary", { requestId })}
          </p>
        </div>
      </div>

      <OtpCodeInput
        value={code}
        onChange={onCodeChange}
        label={t("codeLabel")}
        disabled={isBusy}
      />

      <Button
        type="submit"
        disabled={isBusy}
        className="h-10 w-full cursor-pointer rounded-none bg-ink text-white hover:bg-black disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isVerifying ? t("verifying") : t("verify")}
      </Button>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4 text-xs sm:text-sm">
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
        <button
          type="button"
          disabled={isBusy}
          onClick={onClear}
          className="cursor-pointer text-body underline hover:text-ink disabled:cursor-not-allowed disabled:opacity-50"
        >
          {t("useDifferentInvitation")}
        </button>
      </div>
    </form>
  );
}
