import Link from "next/link";
import { ArrowRight, MessageSquare } from "lucide-react";
import { useTranslations } from "next-intl";
import type { LandlordInquiryBackendStatus } from "@/api/landlord-inquiries.api";
import SectionError from "@/components/shared/SectionError";
import { StatusBadge, type StatusTone } from "@/components/shared/StatusBadge";
import type { LandlordInquiryItem } from "@/services/landlord-inquiries.service";

const INQUIRY_TONE: Record<LandlordInquiryBackendStatus, StatusTone> = {
  NEW: "info",
  READ: "neutral",
  REPLIED: "success",
  ARCHIVED: "neutral",
};

const INQUIRY_STATUS_KEY: Record<LandlordInquiryBackendStatus, "new" | "read" | "replied" | "archived"> = {
  NEW: "new",
  READ: "read",
  REPLIED: "replied",
  ARCHIVED: "archived",
};

interface ListingRecentInquiriesCardProps {
  inquiries: LandlordInquiryItem[];
  isError?: boolean;
  onRetry?: () => void;
}

export function ListingRecentInquiriesCard({
  inquiries,
  isError = false,
  onRetry,
}: ListingRecentInquiriesCardProps) {
  const t = useTranslations("landlord.overview.listingPanels");
  const tStatuses = useTranslations("common.statuses");

  return (
    <div className="flex flex-col justify-between border border-line bg-white p-5 shadow-2xs sm:p-6">
      <div>
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-[13px] font-semibold uppercase tracking-wider text-faint sm:text-sm">
            {t("recentInquiries")}
          </h3>
          <MessageSquare aria-hidden="true" className="size-4 text-faint" />
        </div>
        <div className="mt-5 divide-y divide-line">
          {isError ? (
            <SectionError message={t("inquiriesError")} onRetry={onRetry} />
          ) : inquiries.length === 0 ? (
            <p className="py-6 text-center text-[13px] text-body sm:text-sm">
              {t("noInquiries")}
            </p>
          ) : (
            inquiries.slice(0, 3).map((inq) => (
              <div key={inq.id} className="space-y-1.5 py-3.5 first:pt-0">
                <div className="flex items-center justify-between gap-3">
                  <span className="truncate text-sm font-semibold capitalize tracking-wide text-ink">
                    {inq.visitorName}
                  </span>
                  <StatusBadge
                    label={tStatuses(INQUIRY_STATUS_KEY[inq.status])}
                    tone={INQUIRY_TONE[inq.status]}
                    className="text-[13px] sm:text-sm"
                  />
                </div>
                <p className="mb-2 truncate text-[13px] tracking-wide text-faint">
                  {inq.propertyTitle}
                  {inq.unitName ? ` · ${inq.unitName}` : ""}
                </p>
                <p className="line-clamp-2 text-[13px] leading-relaxed tracking-wide text-body sm:text-sm">
                  {inq.message}
                </p>
              </div>
            ))
          )}
        </div>
      </div>
      <Link
        href="/landlord/inquiries"
        className="mt-5 inline-flex items-center justify-between border-t border-line pt-4 text-[13px] font-semibold text-ink hover:underline sm:text-sm"
      >
        <span>{t("manageAllInquiries")}</span>
        <ArrowRight aria-hidden="true" className="size-3.5" />
      </Link>
    </div>
  );
}
