"use client";

import { useLocale, useTranslations } from "next-intl";
import type { LandlordInquiryBackendStatus } from "@/api/landlord-inquiries.api";
import { Pagination } from "@/components/shared/Pagination";
import { StatusBadge, type StatusTone } from "@/components/shared/StatusBadge";
import type { AppLocale } from "@/i18n/config";
import { formatDateTimeLocalized } from "@/i18n/formatting";
import type { LandlordInquiryItem } from "@/services/landlord-inquiries.service";

const TONE: Record<LandlordInquiryBackendStatus, StatusTone> = {
  NEW: "info",
  READ: "neutral",
  REPLIED: "success",
  ARCHIVED: "neutral",
};

interface InquiryListProps {
  inquiries: LandlordInquiryItem[];
  selectedId: string | null;
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  onSelect: (id: string) => void;
  onPageChange: (page: number) => void;
}

export function InquiryList({
  inquiries,
  selectedId,
  currentPage,
  totalPages,
  totalItems,
  itemsPerPage,
  onSelect,
  onPageChange,
}: InquiryListProps) {
  const t = useTranslations("landlord.inquiries");
  const locale = useLocale() as AppLocale;

  return (
    <div className="space-y-3 xl:col-span-2">
      {inquiries.map((inquiry) => {
        const selected = selectedId === inquiry.id;
        return (
          <button
            key={inquiry.id}
            type="button"
            onClick={() => onSelect(inquiry.id)}
            aria-current={selected ? "true" : undefined}
            className={`w-full cursor-pointer border p-4 text-left transition-colors ${
              selected
                ? "border-brand-blue/40 bg-brand-tint/30"
                : "border-line bg-white hover:bg-surface/40"
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <span className="truncate text-[15px] font-bold tracking-wide text-ink">
                {inquiry.visitorName}
              </span>
              <StatusBadge label={inquiry.status} tone={TONE[inquiry.status]} />
            </div>
            <p className="mt-1.5 truncate text-xs font-medium text-brand-blue">
              {inquiry.propertyTitle}
              {inquiry.unitName ? ` · ${inquiry.unitName}` : ""}
            </p>
            {inquiry.propertyLocation && (
              <p className="truncate text-xs text-faint">
                {inquiry.propertyLocation}
              </p>
            )}
            <p className="mt-2 line-clamp-2 text-xs tracking-wide text-body">
              {inquiry.message}
            </p>
            <p className="mt-2 text-xs text-faint">
              {formatDateTimeLocalized(inquiry.createdAt, locale)}
            </p>
          </button>
        );
      })}

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={totalItems}
        itemsPerPage={itemsPerPage}
        itemLabel={t("paginationLabel")}
        onPageChange={onPageChange}
        className="mt-4 pt-4"
      />
    </div>
  );
}
