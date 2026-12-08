import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface InvitationPasswordFormProps {
  password: string;
  confirmation: string;
  isBusy: boolean;
  isActivating: boolean;
  onPasswordChange: (value: string) => void;
  onConfirmationChange: (value: string) => void;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
}

export function InvitationPasswordForm({
  password,
  confirmation,
  isBusy,
  isActivating,
  onPasswordChange,
  onConfirmationChange,
  onSubmit,
}: InvitationPasswordFormProps) {
  const t = useTranslations("auth.invitationActivation");
  const [showPassword, setShowPassword] = useState(false);

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <label className="block space-y-1.5 text-sm font-medium text-ink">
        {t("passwordLabel")}
        <div className="relative">
          <Input
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            value={password}
            disabled={isBusy}
            onChange={(event) => onPasswordChange(event.target.value)}
            className="h-10 rounded-none border-line pr-10"
            required
          />
          <button
            type="button"
            onClick={() => setShowPassword((value) => !value)}
            aria-label={showPassword ? t("hidePassword") : t("showPassword")}
            className="absolute inset-y-0 right-0 flex w-10 cursor-pointer items-center justify-center text-faint hover:text-ink"
          >
            {showPassword ? <EyeOff aria-hidden="true" className="size-4" /> : <Eye aria-hidden="true" className="size-4" />}
          </button>
        </div>
      </label>

      <label className="block space-y-1.5 text-sm font-medium text-ink">
        {t("confirmationLabel")}
        <Input
          type={showPassword ? "text" : "password"}
          autoComplete="new-password"
          value={confirmation}
          disabled={isBusy}
          onChange={(event) => onConfirmationChange(event.target.value)}
          className="h-10 rounded-none border-line"
          required
        />
      </label>

      <p className="text-xs leading-relaxed text-body">{t("passwordRequirements")}</p>

      <Button
        type="submit"
        disabled={isBusy}
        className="h-10 w-full cursor-pointer rounded-none bg-ink text-white hover:bg-black disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isActivating ? t("activating") : t("activate")}
      </Button>
    </form>
  );
}
