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
  REPLIED: "neutral",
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
    <aside className="flex min-w-0 flex-col justify-between border-b border-line bg-white lg:border-b-0">
      <div className="divide-y divide-line">
        {inquiries.map((inquiry) => {
          const selected = selectedId === inquiry.id;
          return (
            <button
              key={inquiry.id}
              type="button"
              onClick={() => onSelect(inquiry.id)}
              aria-current={selected ? "true" : undefined}
              className={`w-full cursor-pointer border-l-2 px-4 py-3.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1D4ED8] ${
                selected
                  ? "border-l-[#1D4ED8] bg-[#1D4ED8]/[0.05]"
                  : "border-l-transparent bg-white hover:bg-surface/60"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <span className={`truncate text-sm tracking-tight ${selected ? "font-bold text-ink" : "font-semibold text-ink"}`}>
                  {inquiry.visitorName}
                </span>
                <StatusBadge label={inquiry.status} tone={TONE[inquiry.status]} />
              </div>
              <p className="mt-1 truncate text-xs font-medium text-[#1D4ED8]">
                {inquiry.propertyTitle}
                {inquiry.unitName ? ` · ${inquiry.unitName}` : ""}
              </p>
              <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-body">
                {inquiry.message}
              </p>
              <p className="mt-2 font-mono text-xs text-faint">
                {formatDateTimeLocalized(inquiry.createdAt, locale)}
              </p>
            </button>
          );
        })}
      </div>

      <div className="border-t border-line px-4 py-3">
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={totalItems}
          itemsPerPage={itemsPerPage}
          itemLabel={t("paginationLabel")}
          onPageChange={onPageChange}
          className="mt-0 pt-0"
        />
      </div>
    </aside>
  );
}
