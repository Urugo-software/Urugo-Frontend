import { Check } from "lucide-react";
import { useTranslations } from "next-intl";

export type ActivationStage =
  | "loading"
  | "invalid"
  | "authRequired"
  | "wrongAccount"
  | "resent"
  | "verify"
  | "password"
  | "complete";

const STAGE_ORDER: Partial<Record<ActivationStage, number>> = {
  verify: 0,
  password: 1,
  complete: 2,
};

export function InvitationStepIndicator({
  stage,
  accountMode = "NEW_ACCOUNT",
}: {
  stage: ActivationStage;
  accountMode?: "NEW_ACCOUNT" | "EXISTING_ACCOUNT";
}) {
  const t = useTranslations("auth.invitationActivation.steps");
  const current = STAGE_ORDER[stage];
  if (current === undefined) return null;

  const steps = accountMode === "EXISTING_ACCOUNT"
    ? ([{ key: "verify", label: t("confirm") }] as const)
    : ([
        { key: "verify", label: t("verify") },
        { key: "password", label: t("password") },
      ] as const);

  return (
    <ol
      aria-label={t("ariaLabel")}
      className={`mb-6 grid gap-3 border-y border-line py-3 ${steps.length === 1 ? "grid-cols-1" : "grid-cols-2"}`}
    >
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
