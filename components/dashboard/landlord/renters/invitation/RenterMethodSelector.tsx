import { MailCheck, UserPlus } from "lucide-react";
import { useTranslations } from "next-intl";

export type RenterRegistrationMethod = "invitation" | "manual";

interface RenterMethodSelectorProps {
  method: RenterRegistrationMethod;
  onChange: (method: RenterRegistrationMethod) => void;
  disabled?: boolean;
}

export function RenterMethodSelector({
  method,
  onChange,
  disabled = false,
}: RenterMethodSelectorProps) {
  const t = useTranslations("landlord.renters.invitation.methods");

  return (
    <div
      role="group"
      aria-label={t("groupLabel")}
      className="grid grid-cols-1 gap-3 border-b border-line pb-6 sm:grid-cols-2"
    >
      <button
        type="button"
        disabled={disabled}
        aria-pressed={method === "invitation"}
        onClick={() => onChange("invitation")}
        className={`flex items-start gap-3 border p-4 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
          method === "invitation"
            ? "cursor-pointer border-ink bg-surface/50 text-ink"
            : "cursor-pointer border-line bg-white text-body hover:bg-surface/30"
        }`}
      >
        <div className="shrink-0 bg-ink p-2 text-white">
          <MailCheck aria-hidden="true" className="size-4" />
        </div>
        <div className="space-y-0.5">
          <strong className="block text-[12.5px] font-bold uppercase tracking-wider text-ink">
            {t("invitationTitle")}
          </strong>
          <span className="block text-xs leading-relaxed text-faint">
            {t("invitationDesc")}
          </span>
        </div>
      </button>

      <button
        type="button"
        disabled={disabled}
        aria-pressed={method === "manual"}
        onClick={() => onChange("manual")}
        className={`flex items-start gap-3 border p-4 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
          method === "manual"
            ? "cursor-pointer border-ink bg-surface/50 text-ink"
            : "cursor-pointer border-line bg-white text-body hover:bg-surface/30"
        }`}
      >
        <div className="shrink-0 bg-ink p-2 text-white">
          <UserPlus aria-hidden="true" className="size-4" />
        </div>
        <div className="space-y-0.5">
          <strong className="block text-[12.5px] font-bold uppercase tracking-wider text-ink">
            {t("manualTitle")}
          </strong>
          <span className="block text-xs leading-relaxed text-faint">
            {t("manualDesc")}
          </span>
        </div>
      </button>
    </div>
  );
}
