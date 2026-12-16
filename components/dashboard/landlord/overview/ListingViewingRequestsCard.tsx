import Link from "next/link";
import { ArrowRight, Calendar } from "lucide-react";
import { useTranslations } from "next-intl";
import SectionError from "@/components/shared/SectionError";
import { StatusBadge, type StatusTone } from "@/components/shared/StatusBadge";
import type { ViewingRequest, ViewingStatus } from "@/types/landlord";

const VIEWING_TONE: Record<ViewingStatus, StatusTone> = {
  Pending: "warning",
  Confirmed: "success",
  Passed: "neutral",
  Rescheduled: "info",
  Rejected: "danger",
};

const VIEWING_STATUS_KEY: Record<
  ViewingStatus,
  "pending" | "confirmed" | "passed" | "rescheduled" | "rejected"
> = {
  Pending: "pending",
  Confirmed: "confirmed",
  Passed: "passed",
  Rescheduled: "rescheduled",
  Rejected: "rejected",
};

interface ListingViewingRequestsCardProps {
  viewings: ViewingRequest[];
  isError?: boolean;
  onRetry?: () => void;
}

export function ListingViewingRequestsCard({
  viewings,
  isError = false,
  onRetry,
}: ListingViewingRequestsCardProps) {
  const t = useTranslations("landlord.overview.listingPanels");
  const tStatuses = useTranslations("common.statuses");

  return (
    <div className="flex flex-col justify-between border border-line bg-white p-5 shadow-2xs sm:p-6">
      <div>
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-[13px] font-semibold uppercase tracking-wider text-faint sm:text-sm">
            {t("viewingRequests")}
          </h3>
          <Calendar aria-hidden="true" className="size-4 text-faint" />
        </div>
        <div className="mt-5 divide-y divide-line">
          {isError ? (
            <SectionError message={t("viewingsError")} onRetry={onRetry} />
          ) : viewings.length === 0 ? (
            <p className="py-6 text-center text-[13px] text-body sm:text-sm">
              {t("noViewings")}
            </p>
          ) : (
            viewings.slice(0, 3).map((req) => (
              <div key={req.id} className="space-y-1.5 py-3.5 first:pt-0">
                <div className="flex items-center justify-between gap-3">
                  <span className="truncate text-sm font-semibold capitalize tracking-wide text-ink">
                    {req.requesterName}
                  </span>
                  <StatusBadge
                    label={tStatuses(VIEWING_STATUS_KEY[req.status])}
                    tone={VIEWING_TONE[req.status]}
                    className="text-[13px] sm:text-sm"
                  />
                </div>
                <p className="truncate text-[13px] text-body sm:text-sm">
                  {req.propertyName}
                </p>
                <p className="font-ibm text-[13px] text-faint sm:text-sm">
                  {req.preferredTime
                    ? `${req.preferredDate} · ${req.preferredTime}`
                    : req.preferredDate}
                </p>
              </div>
            ))
          )}
        </div>
      </div>
      <Link
        href="/landlord/viewings"
        className="mt-5 inline-flex items-center justify-between border-t border-line pt-4 text-[13px] font-semibold text-ink hover:underline sm:text-sm"
      >
        <span>{t("manageViewings")}</span>
        <ArrowRight aria-hidden="true" className="size-3.5" />
      </Link>
    </div>
  );
}
