import Link from "next/link";
import { AlertTriangle, CalendarPlus, CheckCircle2, Clock, RotateCcw, XCircle } from "lucide-react";
import { useTranslations } from "next-intl";
import type { LandlordRenterLeaseStatus } from "@/api/landlord-renters.api";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { isClosingLeaseTransition } from "@/utils/landlord-tenancies";

interface TenancyLifecycleActionsProps {
  currentStatus: LandlordRenterLeaseStatus;
  transitions: readonly LandlordRenterLeaseStatus[];
  isUpdating: boolean;
  canExtend?: boolean;
  onSelectTransition: (targetStatus: LandlordRenterLeaseStatus) => void;
  onOpenExtend?: () => void;
}

function transitionIcon(status: LandlordRenterLeaseStatus) {
  switch (status) {
    case "ACTIVE":
      return CheckCircle2;
    case "GRACE_PERIOD":
      return Clock;
    case "PENDING":
      return RotateCcw;
    case "TERMINATED":
    case "EXPIRED":
    case "INACTIVE":
    default:
      return XCircle;
  }
}

export function TenancyLifecycleActions({
  currentStatus,
  transitions,
  isUpdating,
  canExtend = false,
  onSelectTransition,
  onOpenExtend,
}: TenancyLifecycleActionsProps) {
  const t = useTranslations("landlord.tenancies.lifecycle");

  return (
    <section className="space-y-4 border border-line bg-white p-5 shadow-2xs sm:p-6">
      <div>
        <h2 className="text-xs font-semibold uppercase tracking-wider text-faint">
          {t("heading")}
        </h2>
        <p className="mt-1 text-sm text-body">{t("subtitle")}</p>
      </div>

      {transitions.length === 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-3 border border-line bg-surface/50 p-4 text-xs text-body">
          <div className="flex items-start gap-2">
            <AlertTriangle aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-faint" />
            <p>
              {currentStatus === "EXPIRED" && canExtend
                ? t("expiredExtendMessage")
                : t("terminalMessage", { status: currentStatus })}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {currentStatus === "EXPIRED" && canExtend && onOpenExtend && (
              <Button
                type="button"
                size="sm"
                onClick={onOpenExtend}
                className="h-8 cursor-pointer gap-1.5 rounded-none text-xs font-semibold"
              >
                <CalendarPlus aria-hidden="true" className="size-3.5" />
                <span>{t("extendExpiredAction")}</span>
              </Button>
            )}
            <Link
              href="/landlord/renter-history"
              className={cn(buttonVariants({ variant: "outline", size: "sm" }), "h-8 rounded-none text-xs")}
            >
              {t("reportDebtLink")}
            </Link>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-2.5">
          {transitions.map((targetStatus) => {
            const Icon = transitionIcon(targetStatus);
            const isClosing = isClosingLeaseTransition(targetStatus);
            const isPrimary = targetStatus === "ACTIVE";
            return (
              <Button
                key={targetStatus}
                type="button"
                disabled={isUpdating}
                variant={isPrimary ? "default" : "outline"}
                onClick={() => onSelectTransition(targetStatus)}
                className={cn(
                  "h-9 cursor-pointer gap-1.5 rounded-none px-4 text-xs font-semibold",
                  isClosing && "border-rose-300 text-rose-700 hover:bg-rose-50 hover:text-rose-800",
                )}
              >
                <Icon aria-hidden="true" className="size-3.5" />
                <span>{t(`actions.${targetStatus}`)}</span>
              </Button>
            );
          })}
        </div>
      )}
    </section>
  );
}
