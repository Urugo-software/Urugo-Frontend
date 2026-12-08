import { ArrowLeft, ArrowRight, CheckCircle2, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";

interface OnboardingNavActionsProps {
  backLabel: string;
  onBack: () => void;
  primaryLabel?: string;
  onPrimary?: () => void;
  primaryDisabled?: boolean;
  isSubmitting?: boolean;
  isFinalConfirm?: boolean;
  secondaryLabel?: string;
  onSecondary?: () => void;
}

export function OnboardingNavActions({
  backLabel,
  onBack,
  primaryLabel,
  onPrimary,
  primaryDisabled = false,
  isSubmitting = false,
  isFinalConfirm = false,
  secondaryLabel,
  onSecondary,
}: OnboardingNavActionsProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-6">
      <motion.div whileHover={{ x: -2 }} whileTap={{ scale: 0.98 }}>
        <Button
          type="button"
          variant="outline"
          disabled={isSubmitting}
          onClick={onBack}
          className="group h-10 cursor-pointer gap-2 rounded-none border-line px-4 text-xs font-semibold text-ink transition-colors hover:border-ink hover:bg-surface"
        >
          <ArrowLeft aria-hidden="true" className="size-3.5 transition-transform duration-200 group-hover:-translate-x-1" />
          <span>{backLabel}</span>
        </Button>
      </motion.div>

      <div className="flex flex-wrap items-center gap-2.5">
        {secondaryLabel && onSecondary && (
          <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }}>
            <Button
              type="button"
              variant="outline"
              disabled={isSubmitting}
              onClick={onSecondary}
              className="h-10 cursor-pointer rounded-none border-rose-300 px-4 text-xs font-semibold text-rose-800 transition-colors hover:bg-rose-50"
            >
              {secondaryLabel}
            </Button>
          </motion.div>
        )}
        {primaryLabel && onPrimary && (
          <motion.div whileHover={primaryDisabled || isSubmitting ? undefined : { scale: 1.01 }} whileTap={primaryDisabled || isSubmitting ? undefined : { scale: 0.98 }}>
            <Button
              type="button"
              disabled={primaryDisabled || isSubmitting}
              onClick={onPrimary}
              className="group h-10 cursor-pointer gap-2 rounded-none bg-ink px-5 text-xs font-semibold text-white transition-colors hover:bg-black disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSubmitting ? (
                <Loader2 aria-hidden="true" className="size-4 animate-spin" />
              ) : isFinalConfirm ? (
                <CheckCircle2 aria-hidden="true" className="size-4 transition-transform duration-200 group-hover:scale-110" />
              ) : null}
              <span>{primaryLabel}</span>
              {!isSubmitting && !isFinalConfirm && (
                <ArrowRight aria-hidden="true" className="size-3.5 transition-transform duration-200 group-hover:translate-x-1" />
              )}
            </Button>
          </motion.div>
        )}
      </div>
    </div>
  );
}
