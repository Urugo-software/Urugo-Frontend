"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { Archive, Building2, CheckCheck, ExternalLink, Mail, MapPin, Phone } from "lucide-react";
import type { LandlordInquiryBackendStatus } from "@/api/landlord-inquiries.api";
import { StatusBadge, type StatusTone } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import type { LandlordInquiryItem } from "@/services/landlord-inquiries.service";

const TONE: Record<LandlordInquiryBackendStatus, StatusTone> = {
  NEW: "info",
  READ: "neutral",
  REPLIED: "neutral",
  ARCHIVED: "neutral",
};

interface InquiryDetailHeaderProps {
  inquiry: LandlordInquiryItem;
  isUpdatingStatus: boolean;
  onMarkRead: (id: string) => Promise<void>;
  onRequestArchive: () => void;
}

export function InquiryDetailHeader({
  inquiry,
  isUpdatingStatus,
  onMarkRead,
  onRequestArchive,
}: InquiryDetailHeaderProps) {
  const t = useTranslations("landlord.inquiries");
  const propertyLabel = `${inquiry.propertyTitle}${inquiry.unitName ? ` · ${inquiry.unitName}` : ""}`;

  return (
    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-4">
      <div className="min-w-0 space-y-1.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <h2 className="text-base font-bold tracking-tight text-ink sm:text-lg">
            {inquiry.visitorName}
          </h2>
          <StatusBadge label={inquiry.status} tone={TONE[inquiry.status]} />
        </div>

        {(inquiry.visitorPhone || inquiry.visitorEmail) && (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-body">
            {inquiry.visitorPhone && (
              <a href={`tel:${inquiry.visitorPhone.replace(/[^\d+]/g, "")}`} className="inline-flex items-center gap-1.5 transition-colors hover:text-[#1D4ED8] hover:underline">
                <Phone aria-hidden="true" className="size-3.5 text-faint" />
                <span>{inquiry.visitorPhone}</span>
              </a>
            )}
            {inquiry.visitorEmail && (
              <a href={`mailto:${inquiry.visitorEmail}`} className="inline-flex items-center gap-1.5 transition-colors hover:text-[#1D4ED8] hover:underline">
                <Mail aria-hidden="true" className="size-3.5 text-faint" />
                <span>{inquiry.visitorEmail}</span>
              </a>
            )}
          </div>
        )}

        {inquiry.propertyLocation && (
          <p className="flex items-center gap-1.5 text-xs text-faint">
            <MapPin aria-hidden="true" className="size-3.5 shrink-0" />
            <span>{inquiry.propertyLocation}</span>
          </p>
        )}
      </div>

      <div className="flex max-w-full flex-wrap items-center justify-end gap-2">
        {inquiry.propertyDeleted ? (
          <span className="inline-flex h-8 items-center gap-1.5 border border-line bg-surface px-2.5 text-xs font-medium text-faint">
            <Building2 aria-hidden="true" className="size-3.5 shrink-0" />
            <span className="truncate">{propertyLabel} · {t("propertyDeleted")}</span>
          </span>
        ) : (
          <Link
            href={`/landlord/properties/${encodeURIComponent(inquiry.propertyId)}`}
            className="inline-flex h-8 max-w-xs items-center gap-1.5 border border-line bg-white px-2.5 text-xs font-semibold text-[#1D4ED8] transition-colors hover:border-[#1D4ED8]/50 hover:bg-[#1D4ED8]/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]"
          >
            <Building2 aria-hidden="true" className="size-3.5 shrink-0" />
            <span className="truncate">{propertyLabel}</span>
            <ExternalLink aria-hidden="true" className="size-3 shrink-0 opacity-80" />
          </Link>
        )}

        {inquiry.status === "NEW" && (
          <Button type="button" size="sm" variant="outline" disabled={isUpdatingStatus} onClick={() => void onMarkRead(inquiry.id)} className="h-8 cursor-pointer rounded-none border-line bg-white px-3 text-xs font-medium text-ink hover:border-[#1D4ED8]/50 hover:text-[#1D4ED8]">
            <CheckCheck aria-hidden="true" className="size-3.5" />
            <span>{t("markAsRead")}</span>
          </Button>
        )}
        {inquiry.status !== "ARCHIVED" && (
          <Button type="button" size="sm" variant="outline" disabled={isUpdatingStatus} onClick={onRequestArchive} className="h-8 cursor-pointer rounded-none border-line bg-white px-3 text-xs font-medium text-ink hover:border-[#1D4ED8]/50 hover:text-[#1D4ED8]">
            <Archive aria-hidden="true" className="size-3.5" />
            <span>{t("archive")}</span>
          </Button>
        )}
      </div>
    </div>
  );
}
