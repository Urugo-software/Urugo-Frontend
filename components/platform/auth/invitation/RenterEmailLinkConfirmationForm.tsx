import { MailCheck } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { RenterIdentityForm } from "@/hooks/useRenterInvitationActivation";

interface Props {
  identity: RenterIdentityForm;
  accountMode: "NEW_ACCOUNT" | "EXISTING_ACCOUNT";
  password: string;
  confirmation: string;
  consentChecked: boolean;
  isBusy: boolean;
  isConfirming: boolean;
  resendSeconds: number;
  onIdentityChange: (identity: RenterIdentityForm) => void;
  onPasswordChange: (value: string) => void;
  onConfirmationChange: (value: string) => void;
  onConsentChange: (value: boolean) => void;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
  onResend: () => void;
}

export function RenterEmailLinkConfirmationForm(props: Props) {
  const t = useTranslations("auth.invitationActivation");
  const update = (field: keyof RenterIdentityForm, value: string) =>
    props.onIdentityChange({ ...props.identity, [field]: value });
  return (
    <form onSubmit={props.onSubmit} className="space-y-4">
      {props.accountMode === "NEW_ACCOUNT" && <div className="space-y-3">
        <label className="block space-y-1 text-sm font-medium">{t("nameLabel")}
          <Input value={props.identity.name} disabled={props.isBusy} onChange={(e) => update("name", e.target.value)} required />
        </label>
        <label className="block space-y-1 text-sm font-medium">{t("emailLabel")}
          <Input type="email" value={props.identity.email} readOnly className="bg-surface" />
        </label>
        <label className="block space-y-1 text-sm font-medium">{t("phoneLabel")}
          <Input type="tel" autoComplete="tel" value={props.identity.phoneNumber} disabled={props.isBusy} onChange={(e) => update("phoneNumber", e.target.value)} required />
        </label>
        <label className="block space-y-1 text-sm font-medium">{t("nationalIdLabel")}
          <Input inputMode="numeric" autoComplete="off" value={props.identity.nationalId} disabled={props.isBusy} onChange={(e) => update("nationalId", e.target.value)} required />
        </label>
        <label className="block space-y-1 text-sm font-medium">{t("passwordLabel")}
          <Input type="password" autoComplete="new-password" value={props.password} disabled={props.isBusy} onChange={(e) => props.onPasswordChange(e.target.value)} required />
        </label>
        <label className="block space-y-1 text-sm font-medium">{t("confirmationLabel")}
          <Input type="password" autoComplete="new-password" value={props.confirmation} disabled={props.isBusy} onChange={(e) => props.onConfirmationChange(e.target.value)} required />
        </label>
        <p className="text-xs text-body">{t("passwordRequirements")}</p>
      </div>}
      <label className="flex cursor-pointer items-start gap-2.5 border border-line bg-surface/50 p-3 text-xs leading-relaxed text-ink">
        <input type="checkbox" checked={props.consentChecked} disabled={props.isBusy} onChange={(e) => props.onConsentChange(e.target.checked)} className="mt-0.5 size-4 accent-ink" />
        <span>{t(props.accountMode === "EXISTING_ACCOUNT" ? "existingConsent" : "newAccountConsent")}</span>
      </label>
      <Button type="submit" disabled={props.isBusy} className="h-10 w-full rounded-none bg-ink text-white">
        {props.isConfirming ? t("confirming") : t("confirmRegistration")}
      </Button>
      <div className="border-t border-line pt-3 text-center">
        <button type="button" disabled={props.isBusy || props.resendSeconds > 0} onClick={props.onResend} className="inline-flex items-center gap-1.5 text-sm text-brand-blue underline disabled:opacity-50">
          <MailCheck aria-hidden="true" className="size-4" />
          {props.isBusy ? t("resending") : props.resendSeconds ? t("resendWait", { seconds: props.resendSeconds }) : t("resendLink")}
        </button>
      </div>
    </form>
  );
}
