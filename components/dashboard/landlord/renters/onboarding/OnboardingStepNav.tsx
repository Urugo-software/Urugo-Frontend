import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import type { OnboardingStepId } from "@/utils/tenancy-onboarding";

const STEPS: OnboardingStepId[] = [
  "renter",
  "obligation",
  "property",
  "terms",
  "agreement",
  "confirm",
];

interface OnboardingStepNavProps {
  currentStep: OnboardingStepId;
}

export function OnboardingStepNav({ currentStep }: OnboardingStepNavProps) {
  const t = useTranslations("landlord.renters.onboarding.steps");
  const currentIndex = STEPS.indexOf(currentStep);

  return (
    <nav aria-label={t("ariaLabel")} className="overflow-x-auto border-b border-line pb-4">
      <ol className="flex min-w-max items-center gap-2 text-xs">
        {STEPS.map((stepId, index) => {
          const isActive = index === currentIndex;
          const isCompleted = index < currentIndex;
          return (
            <li key={stepId} className="flex items-center gap-2">
              <span
                className={cn(
                  "inline-flex size-6 items-center justify-center font-mono text-[11px] font-bold",
                  isActive
                    ? "bg-ink text-white"
                    : isCompleted
                      ? "bg-emerald-100 text-emerald-900"
                      : "border border-line bg-surface text-faint",
                )}
              >
                {index + 1}
              </span>
              <span className={cn(isActive ? "font-bold text-ink" : isCompleted ? "font-medium text-body" : "text-faint")}>
                {t(stepId)}
              </span>
              {index < STEPS.length - 1 && <span className="mx-1 text-line">/</span>}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
