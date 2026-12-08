import { Check } from "lucide-react";
import { useTranslations } from "next-intl";

export type ActivationStage = "access" | "verify" | "password" | "complete";

const STAGE_ORDER: Record<ActivationStage, number> = {
  access: 0,
  verify: 1,
  password: 2,
  complete: 3,
};

export function InvitationStepIndicator({ stage }: { stage: ActivationStage }) {
  const t = useTranslations("auth.invitationActivation.steps");
  const current = STAGE_ORDER[stage];
  const steps = [
    { key: "invitation", label: t("invitation") },
    { key: "verify", label: t("verify") },
    { key: "password", label: t("password") },
  ] as const;

  return (
    <ol aria-label={t("ariaLabel")} className="mb-6 grid grid-cols-3 gap-2 border-y border-line py-3">
      {steps.map((step, index) => {
        const done = current > index;
        const active = current === index;
        return (
          <li key={step.key} className="flex items-center gap-2 text-xs">
            <span
              className={`flex size-5 shrink-0 items-center justify-center rounded-full font-mono text-[11px] font-bold ${
                done
                  ? "bg-emerald-700 text-white"
                  : active
                    ? "bg-ink text-white"
                    : "border border-line bg-surface text-faint"
              }`}
            >
              {done ? <Check aria-hidden="true" className="size-3" /> : index + 1}
            </span>
            <span className={`truncate font-medium ${active || done ? "text-ink" : "text-faint"}`}>
              {step.label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
