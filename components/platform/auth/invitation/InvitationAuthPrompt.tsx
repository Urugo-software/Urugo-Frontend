import { LogIn, LogOut, ShieldAlert, XCircle } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";

interface InvitationAuthPromptProps {
  mode: "authRequired" | "wrongAccount";
  isBusy: boolean;
  onSignIn: () => void;
  onSwitchAccount: () => void;
  onCancel: () => void;
}

export function InvitationAuthPrompt({
  mode,
  isBusy,
  onSignIn,
  onSwitchAccount,
  onCancel,
}: InvitationAuthPromptProps) {
  const t = useTranslations("auth.invitationActivation");
  const isWrongAccount = mode === "wrongAccount";

  return (
    <div className="space-y-4">
      <div
        role="status"
        className={`flex items-start gap-3 border p-4 text-xs leading-relaxed sm:text-sm ${
          isWrongAccount
            ? "border-amber-200 bg-amber-50/70 text-amber-950"
            : "border-blue-200 bg-blue-50/70 text-blue-950"
        }`}
      >
        <ShieldAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
        <p>{t(isWrongAccount ? "wrongAccountNotice" : "authRequiredNotice")}</p>
      </div>

      <Button
        type="button"
        disabled={isBusy}
        onClick={isWrongAccount ? onSwitchAccount : onSignIn}
        className="h-10 w-full cursor-pointer gap-2 rounded-none bg-ink text-white hover:bg-black disabled:opacity-60"
      >
        {isWrongAccount ? <LogOut aria-hidden="true" className="size-4" /> : <LogIn aria-hidden="true" className="size-4" />}
        <span>{t(isWrongAccount ? "switchAccount" : "signInToContinue")}</span>
      </Button>

      <Button
        type="button"
        variant="outline"
        disabled={isBusy}
        onClick={onCancel}
        className="h-10 w-full cursor-pointer gap-2 rounded-none border-line bg-white text-ink hover:bg-surface disabled:opacity-60"
      >
        <XCircle aria-hidden="true" className="size-4" />
        <span>{t("cancelInvitation")}</span>
      </Button>
    </div>
  );
}
