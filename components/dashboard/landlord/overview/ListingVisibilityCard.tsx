import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";
import SectionError from "@/components/shared/SectionError";
import { StatusBadge, type StatusTone } from "@/components/shared/StatusBadge";
import type { LiveListingOverviewMetrics } from "@/utils/landlord-metrics";

interface ListingVisibilityCardProps {
  metrics: LiveListingOverviewMetrics;
  isError?: boolean;
  onRetry?: () => void;
}

export function ListingVisibilityCard({
  metrics,
  isError = false,
  onRetry,
}: ListingVisibilityCardProps) {
  const t = useTranslations("landlord.overview.listingPanels");
  const tStatuses = useTranslations("landlord.properties.statuses");

  const breakdown: Array<{
    key: string;
    label: string;
    count: number;
    tone: StatusTone;
  }> = [
    { key: "published", label: tStatuses("Published"), count: metrics.publishedListings, tone: "success" },
    { key: "draft", label: tStatuses("Draft"), count: metrics.draftListings, tone: "neutral" },
    { key: "paused", label: tStatuses("Paused"), count: metrics.pausedListings, tone: "warning" },
    { key: "rented", label: tStatuses("Rented"), count: metrics.rentedListings, tone: "info" },
    { key: "archived", label: tStatuses("Archived"), count: metrics.archivedListings, tone: "neutral" },
  ];

  return (
    <div className="flex flex-col justify-between border border-line bg-white p-5 shadow-2xs sm:p-6">
      <div>
        <h3 className="text-[13px] font-semibold uppercase tracking-wider text-faint sm:text-sm">
          {t("visibilitySnapshot")}
        </h3>
        {isError ? (
          <div className="mt-5">
            <SectionError message={t("visibilityError")} onRetry={onRetry} />
          </div>
        ) : (
          <div className="mt-5 space-y-3">
            {breakdown.map((row) => (
              <div
                key={row.key}
                className="flex items-center justify-between border border-line/70 px-3.5 py-2.5"
              >
                <StatusBadge
                  label={row.label}
                  tone={row.tone}
                  className="text-[13px] sm:text-sm"
                />
                <span className="font-ibm text-sm font-bold text-ink">
                  {row.count}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
      <Link
        href="/landlord/properties"
        className="mt-5 inline-flex items-center justify-between border-t border-line pt-4 text-[13px] font-semibold text-ink hover:underline sm:text-sm"
      >
        <span>{t("manageProperties")}</span>
        <ArrowRight aria-hidden="true" className="size-3.5" />
      </Link>
    </div>
  );
}
