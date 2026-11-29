"use client";

import Link from "next/link";
import { ArrowRight, Calendar, MessageSquare, Sparkles } from "lucide-react";
import { useTranslations } from "next-intl";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { LandlordInquiry, ViewingRequest } from "@/types/landlord";
import type { ListingOnlyDashboardStats } from "@/utils/landlord-metrics";

interface ListingOverviewPanelsProps {
  stats: ListingOnlyDashboardStats;
  inquiries: LandlordInquiry[];
  viewings: ViewingRequest[];
}

const SEED_INQUIRY_IDS = new Set(["inq-101", "inq-102", "inq-103"]);

export function ListingOverviewPanels({
  stats,
  inquiries,
  viewings,
}: ListingOverviewPanelsProps) {
  const t = useTranslations("landlord.overview.listingPanels");
  const tSeedInq = useTranslations("landlord.seed.inquiries");

  const breakdown = [
    {
      key: "published",
      label: "Published",
      count: stats.publishedListings,
      tone: "success" as const,
    },
    {
      key: "draft",
      label: "Draft",
      count: stats.draftListings,
      tone: "neutral" as const,
    },
    {
      key: "paused",
      label: "Paused",
      count: stats.pausedListings,
      tone: "warning" as const,
    },
    {
      key: "rented",
      label: t("rentedStatus"),
      count: stats.rentedListings,
      tone: "info" as const,
    },
    {
      key: "archived",
      label: "Archived",
      count: stats.archivedListings,
      tone: "neutral" as const,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Recent Inquiries */}
        <div className="flex flex-col justify-between border border-line bg-white p-5 shadow-2xs sm:p-6">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[13px]  font-semibold uppercase tracking-wider text-faint sm:text-sm">
                {t("recentInquiries")}
              </h3>
              <MessageSquare aria-hidden="true" className="size-4 text-faint" />
            </div>
            <div className="mt-5  divide-y divide-line">
              {inquiries.length === 0 ? (
                <p className="py-6 text-center  text-[13px] text-body sm:text-sm">
                  {t("noInquiries")}
                </p>
              ) : (
                inquiries.slice(0, 3).map((inq) => (
                  <div key={inq.id} className="space-y-1.5 py-3.5 first:pt-0">
                    <div className="flex items-center justify-between gap-3">
                      <span className="truncate tracking-wide capitalize text-sm font-semibold text-ink">
                        {inq.senderName}
                      </span>
                      <StatusBadge
                        label={inq.status}
                        tone={inq.status === "New" ? "info" : "neutral"}
                        className="text-[13px] sm:text-sm"
                      />
                    </div>
                    <p className="truncate text-[13px] tracking-wide text-faint mb-2">
                      {inq.propertyName}
                    </p>
                    <p className="line-clamp-2 text-[13px] leading-relaxed tracking-wide text-body sm:text-sm">
                      {SEED_INQUIRY_IDS.has(inq.id)
                        ? tSeedInq(`${inq.id}.message`)
                        : inq.message}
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

        {/* Upcoming Viewings */}
        <div className="flex flex-col justify-between border border-line bg-white p-5 shadow-2xs sm:p-6">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[13px] font-semibold uppercase tracking-wider text-faint sm:text-sm">
                {t("viewingRequests")}
              </h3>
              <Calendar aria-hidden="true" className="size-4 text-faint" />
            </div>
            <div className="mt-5 divide-y divide-line">
              {viewings.length === 0 ? (
                <p className="py-6 text-center text-[13px] text-body sm:text-sm">
                  {t("noViewings")}
                </p>
              ) : (
                viewings.slice(0, 3).map((req) => (
                  <div key={req.id} className="space-y-1.5 py-3.5 first:pt-0">
                    <div className="flex items-center justify-between gap-3">
                      <span className="truncate tracking-wide capitalize text-sm font-semibold text-ink">
                        {req.requesterName}
                      </span>
                      <StatusBadge
                        label={req.status}
                        tone={
                          req.status === "Confirmed"
                            ? "success"
                            : req.status === "Pending"
                              ? "warning"
                              : req.status === "Rejected"
                                ? "danger"
                                : "info"
                        }
                        className="text-[13px] sm:text-sm"
                      />
                    </div>
                    <p className="truncate text-[13px] text-body sm:text-sm">
                      {req.propertyName}
                    </p>
                    <p className="font-ibm text-[13px] text-faint sm:text-sm">
                      {req.preferredDate} · {req.preferredTime}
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

        {/* Listing Status Breakdown */}
        <div className="flex flex-col justify-between border border-line bg-white p-5 shadow-2xs sm:p-6">
          <div>
            <h3 className="text-[13px] font-semibold uppercase tracking-wider text-faint sm:text-sm">
              {t("visibilitySnapshot")}
            </h3>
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
          </div>
          <Link
            href="/landlord/properties"
            className="mt-5 inline-flex items-center justify-between border-t border-line pt-4 text-[13px] font-semibold text-ink hover:underline sm:text-sm"
          >
            <span>{t("manageProperties")}</span>
            <ArrowRight aria-hidden="true" className="size-3.5" />
          </Link>
        </div>
      </div>

      {/* Optional Upgrade Path */}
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
