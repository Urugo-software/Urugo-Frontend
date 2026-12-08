import { Check } from "lucide-react";
import { motion } from "framer-motion";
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
  onSelectStep?: (step: OnboardingStepId) => void;
}

export function OnboardingStepNav({ currentStep, onSelectStep }: OnboardingStepNavProps) {
  const t = useTranslations("landlord.renters.onboarding.steps");
  const currentIndex = STEPS.indexOf(currentStep);
  const progress = ((currentIndex + 1) / STEPS.length) * 100;

  return (
    <nav aria-label={t("ariaLabel")} className="space-y-4 border-b border-line pb-5">
      <div className="h-1 w-full overflow-hidden bg-surface">
        <motion.div
          className="h-full bg-ink"
          initial={false}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
      <ol className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        {STEPS.map((stepId, index) => {
          const isActive = index === currentIndex;
          const isCompleted = index < currentIndex;
          const canJump = isCompleted && Boolean(onSelectStep);
          return (
            <li key={stepId}>
              <button
                type="button"
                disabled={!canJump}
                onClick={() => canJump && onSelectStep?.(stepId)}
                className={cn(
                  "relative flex w-full items-center gap-2.5 border px-3 py-2 text-left text-xs transition-colors",
                  isActive
                    ? "border-ink bg-ink text-white"
                    : isCompleted
                      ? "cursor-pointer border-emerald-200 bg-emerald-50/60 text-emerald-950 hover:border-emerald-400"
                      : "cursor-default border-line bg-surface/40 text-faint",
                )}
              >
                <span
                  className={cn(
                    "inline-flex size-5 shrink-0 items-center justify-center font-mono text-[11px] font-bold",
                    isActive
                      ? "bg-white text-ink"
                      : isCompleted
                        ? "bg-emerald-600 text-white"
                        : "border border-line bg-white text-faint",
                  )}
                >
                  {isCompleted ? <Check aria-hidden="true" className="size-3" /> : index + 1}
                </span>
                <span className="truncate font-semibold">{t(stepId)}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
