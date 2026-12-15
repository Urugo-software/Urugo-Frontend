"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { Archive, CheckCheck, ExternalLink, Mail, MapPin, Phone } from "lucide-react";
import type { LandlordInquiryBackendStatus } from "@/api/landlord-inquiries.api";
import { StatusBadge, type StatusTone } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import type { LandlordInquiryItem } from "@/services/landlord-inquiries.service";

const TONE: Record<LandlordInquiryBackendStatus, StatusTone> = {
  NEW: "info",
  READ: "neutral",
  REPLIED: "success",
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

  return (
    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-4">
      <div className="min-w-0 space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-lg font-bold text-ink">{inquiry.visitorName}</h2>
          <span aria-hidden="true" className="text-line">&middot;</span>
          <StatusBadge label={inquiry.status} tone={TONE[inquiry.status]} />
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-medium text-brand-blue">
            {inquiry.propertyTitle}
            {inquiry.unitName ? ` · ${inquiry.unitName}` : ""}
          </span>
          {inquiry.propertyDeleted ? (
            <span className="border border-line bg-surface px-1.5 py-0.5 text-xs font-medium text-faint">
              {t("propertyDeleted")}
            </span>
          ) : (
            <Link
              href={`/landlord/properties/${encodeURIComponent(inquiry.propertyId)}`}
              className="inline-flex items-center gap-1 font-semibold text-brand hover:underline"
            >
              <ExternalLink aria-hidden="true" className="size-3" />
              {t("openProperty")}
            </Link>
          )}
        </div>

        {inquiry.propertyLocation && (
          <p className="flex items-center gap-1 text-xs text-faint">
            <MapPin aria-hidden="true" className="size-3.5 shrink-0" />
            <span>{inquiry.propertyLocation}</span>
          </p>
        )}

        {(inquiry.visitorPhone || inquiry.visitorEmail) && (
          <div className="flex flex-wrap gap-3 pt-1 text-xs text-body">
            {inquiry.visitorPhone && (
              <a
                href={`tel:${inquiry.visitorPhone.replace(/[^\d+]/g, "")}`}
                className="inline-flex items-center gap-1 hover:text-brand-blue hover:underline"
              >
                <Phone aria-hidden="true" className="size-3.5 text-faint" />
                {inquiry.visitorPhone}
              </a>
            )}
            {inquiry.visitorEmail && (
              <a
                href={`mailto:${inquiry.visitorEmail}`}
                className="inline-flex items-center gap-1 hover:text-brand-blue hover:underline"
              >
                <Mail aria-hidden="true" className="size-3.5 text-faint" />
                {inquiry.visitorEmail}
              </a>
            )}
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {inquiry.status === "NEW" && (
          <Button type="button" size="sm" variant="outline" disabled={isUpdatingStatus} onClick={() => void onMarkRead(inquiry.id)} className="cursor-pointer rounded-none text-xs">
            <CheckCheck aria-hidden="true" className="size-3.5" />
            {t("markAsRead")}
          </Button>
        )}
        {inquiry.status !== "ARCHIVED" && (
          <Button type="button" size="sm" variant="outline" disabled={isUpdatingStatus} onClick={onRequestArchive} className="cursor-pointer rounded-none text-xs">
            <Archive aria-hidden="true" className="size-3.5" />
            {t("archive")}
          </Button>
        )}
      </div>
    </div>
  );
}
