import Link from "next/link";
import { Sparkles } from "lucide-react";
import { useTranslations } from "next-intl";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { LandlordInquiryItem } from "@/services/landlord-inquiries.service";
import type { ViewingRequest } from "@/types/landlord";
import type { LiveListingOverviewMetrics } from "@/utils/landlord-metrics";
import { ListingRecentInquiriesCard } from "./ListingRecentInquiriesCard";
import { ListingViewingRequestsCard } from "./ListingViewingRequestsCard";
import { ListingVisibilityCard } from "./ListingVisibilityCard";

interface ListingOverviewPanelsProps {
  metrics: LiveListingOverviewMetrics;
  inquiries: LandlordInquiryItem[];
  viewings: ViewingRequest[];
  propertiesError?: boolean;
  inquiriesError?: boolean;
  viewingsError?: boolean;
  onRetryProperties?: () => void;
  onRetryInquiries?: () => void;
  onRetryViewings?: () => void;
}

export function ListingOverviewPanels({
  metrics,
  inquiries,
  viewings,
  propertiesError = false,
  inquiriesError = false,
  viewingsError = false,
  onRetryProperties,
  onRetryInquiries,
  onRetryViewings,
}: ListingOverviewPanelsProps) {
  const t = useTranslations("landlord.overview.listingPanels");

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <ListingRecentInquiriesCard
          inquiries={inquiries}
          isError={inquiriesError}
          onRetry={onRetryInquiries}
        />
        <ListingViewingRequestsCard
          viewings={viewings}
          isError={viewingsError}
          onRetry={onRetryViewings}
        />
        <ListingVisibilityCard
          metrics={metrics}
          isError={propertiesError}
          onRetry={onRetryProperties}
        />
      </div>

      <div className="flex flex-col gap-5 border border-blue-200 bg-brand-tint/60 p-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3.5">
          <Sparkles
            aria-hidden="true"
            className="mt-0.5 size-5 shrink-0 text-brand-blue"
          />
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-ink">{t("upgradeTitle")}</h3>
            <p className="text-[13px] leading-relaxed text-body sm:text-sm">
              {t("upgradeDesc")}
            </p>
          </div>
        </div>
        <Link
          href="/landlord/settings?tab=service"
          className={cn(
            buttonVariants({ variant: "default" }),
            "h-10 shrink-0 rounded-none px-4 text-[13px] font-semibold sm:text-sm",
          )}
        >
          {t("exploreManagedTools")}
        </Link>
      </div>
    </div>
  );
}
