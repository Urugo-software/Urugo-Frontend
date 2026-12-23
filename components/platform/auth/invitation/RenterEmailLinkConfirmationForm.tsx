import { useState } from "react";
import { Eye, EyeOff, Lock, MailCheck } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { RenterIdentityForm } from "@/hooks/useRenterInvitationActivation";

interface Props {
  identity: RenterIdentityForm;
  accountMode: "NEW_ACCOUNT" | "EXISTING_ACCOUNT";
  maskedNationalId?: string;
  editingNationalId: boolean;
  password: string;
  confirmation: string;
  consentChecked: boolean;
  isBusy: boolean;
  isConfirming: boolean;
  resendSeconds: number;
  onIdentityChange: (identity: RenterIdentityForm) => void;
  onEditingNationalIdChange: (editing: boolean) => void;
  onPasswordChange: (value: string) => void;
  onConfirmationChange: (value: string) => void;
  onConsentChange: (value: boolean) => void;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
  onResend: () => void;
}

const INPUT_CLASS =
  "h-11 w-full rounded-md border border-line bg-white px-3.5 text-sm text-ink placeholder:text-body/60 focus-visible:border-brand-blue focus-visible:ring-2 focus-visible:ring-brand-blue/20 disabled:cursor-not-allowed disabled:bg-surface/70 disabled:opacity-65";
const READONLY_CLASS =
  "h-11 w-full cursor-default rounded-md border border-line bg-surface/60 px-3.5 text-sm text-ink focus-visible:border-brand-blue focus-visible:ring-2 focus-visible:ring-brand-blue/20";

export function RenterEmailLinkConfirmationForm(props: Props) {
  const t = useTranslations("auth.invitationActivation");
  const tLogin = useTranslations("auth.login");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const update = (field: keyof RenterIdentityForm, value: string) =>
    props.onIdentityChange({ ...props.identity, [field]: value });

  return (
    <form onSubmit={props.onSubmit} className="space-y-6">
      {props.accountMode === "NEW_ACCOUNT" && (
        <div className="space-y-5">
          <label className="block space-y-1.5 text-sm font-medium text-ink">
            <span>{t("nameLabel")}</span>
            <Input className={INPUT_CLASS} value={props.identity.name} disabled={props.isBusy} onChange={(e) => update("name", e.target.value)} required />
          </label>
          <label className="block space-y-1.5 text-sm font-medium text-ink">
            <span>{t("emailLabel")}</span>
            <Input type="email" readOnly value={props.identity.email} className={READONLY_CLASS} />
          </label>
          <label className="block space-y-1.5 text-sm font-medium text-ink">
            <span>{t("phoneLabel")}</span>
            <Input type="tel" autoComplete="tel" className={INPUT_CLASS} value={props.identity.phoneNumber} disabled={props.isBusy} onChange={(e) => update("phoneNumber", e.target.value)} required />
          </label>
          {props.maskedNationalId ? (
            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5 text-sm font-medium text-ink">
                <span>{t("nationalIdLabel")}</span>
                <Lock aria-hidden="true" className="size-3.5 text-body" />
              </div>
              <Input type="text" readOnly value={props.maskedNationalId} aria-label={t("nationalIdLabel")} aria-readonly="true" className={`${READONLY_CLASS} font-mono tracking-widest`} />
              <p className="text-xs leading-relaxed text-body">{t("nationalIdInvitedNote")}</p>
            </div>
          ) : (
            <label htmlFor="renter-confirm-national-id" className="block space-y-1.5 text-sm font-medium text-ink">
              <span>{t("nationalIdLabel")}</span>
              <Input id="renter-confirm-national-id" inputMode="numeric" autoComplete="off" className={`${INPUT_CLASS} font-mono tracking-wider`} value={props.identity.nationalId} disabled={props.isBusy} onChange={(e) => update("nationalId", e.target.value)} required />
            </label>
          )}
          <div className="space-y-4 border-t border-line pt-5">
            <label className="block space-y-1.5 text-sm font-medium text-ink">
              <span>{t("passwordLabel")}</span>
              <div className="relative">
                <Input type={showPassword ? "text" : "password"} autoComplete="new-password" className={`${INPUT_CLASS} pr-11`} value={props.password} disabled={props.isBusy} onChange={(e) => props.onPasswordChange(e.target.value)} required />
                <button type="button" onClick={() => setShowPassword((v) => !v)} aria-label={tLogin(showPassword ? "hidePassword" : "showPassword")} className="absolute inset-y-0 right-0 flex w-11 cursor-pointer items-center justify-center text-body hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue/30">
                  {showPassword ? <EyeOff aria-hidden="true" className="size-4" /> : <Eye aria-hidden="true" className="size-4" />}
                </button>
              </div>
            </label>
            <label className="block space-y-1.5 text-sm font-medium text-ink">
              <span>{t("confirmationLabel")}</span>
              <div className="relative">
                <Input type={showConfirm ? "text" : "password"} autoComplete="new-password" className={`${INPUT_CLASS} pr-11`} value={props.confirmation} disabled={props.isBusy} onChange={(e) => props.onConfirmationChange(e.target.value)} required />
                <button type="button" onClick={() => setShowConfirm((v) => !v)} aria-label={tLogin(showConfirm ? "hidePassword" : "showPassword")} className="absolute inset-y-0 right-0 flex w-11 cursor-pointer items-center justify-center text-body hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue/30">
                  {showConfirm ? <EyeOff aria-hidden="true" className="size-4" /> : <Eye aria-hidden="true" className="size-4" />}
                </button>
              </div>
            </label>
            <p className="text-xs leading-relaxed text-body">{t("passwordRequirements")}</p>
          </div>
        </div>
      )}
      <label className="flex cursor-pointer items-start gap-3 rounded-md border border-line bg-surface/50 p-4 text-sm leading-relaxed text-ink">
        <input type="checkbox" checked={props.consentChecked} disabled={props.isBusy} onChange={(e) => props.onConsentChange(e.target.checked)} className="mt-0.5 size-4 shrink-0 accent-brand-blue focus-visible:ring-2 focus-visible:ring-brand-blue/30" />
        <span>{t(props.accountMode === "EXISTING_ACCOUNT" ? "existingConsent" : "newAccountConsent")}</span>
      </label>
      <Button type="submit" disabled={props.isBusy} className="h-12 w-full rounded-md bg-brand-blue text-sm font-semibold text-white transition-colors hover:bg-brand-blue/90 focus-visible:ring-2 focus-visible:ring-brand-blue/40 disabled:cursor-not-allowed disabled:opacity-60">
        {props.isConfirming ? t("confirming") : t("confirmRegistration")}
      </Button>
      <div className="border-t border-line pt-4 text-center">
        <button type="button" disabled={props.isBusy || props.resendSeconds > 0} onClick={props.onResend} className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-brand-blue underline-offset-4 hover:underline disabled:cursor-not-allowed disabled:opacity-50">
          <MailCheck aria-hidden="true" className="size-4" />
          {props.isBusy ? t("resending") : props.resendSeconds ? t("resendWait", { seconds: props.resendSeconds }) : t("resendLink")}
        </button>
      </div>
    </form>
  );
}
