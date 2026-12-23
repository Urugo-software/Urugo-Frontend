"use client";

import { useLocale, useTranslations } from "next-intl";
import { Pagination } from "@/components/shared/Pagination";
import type { AppLocale } from "@/i18n/config";
import { formatDateTimeLocalized } from "@/i18n/formatting";
import type { LandlordInquiryItem } from "@/services/landlord-inquiries.service";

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
              className={`flex w-full cursor-pointer items-center justify-between gap-3 border-l-2 px-4 py-3.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand ${
                selected
                  ? "border-l-brand bg-surface"
                  : "border-l-transparent bg-white hover:bg-surface/60"
              }`}
            >
              <div className="min-w-0 space-y-0.5">
                <span className={`block truncate text-sm tracking-tight ${selected ? "font-bold text-ink" : "font-medium text-ink"}`}>
                  {inquiry.visitorName}
                </span>
                <span className="block truncate text-xs text-faint">
                  {formatDateTimeLocalized(inquiry.createdAt, locale)}
                </span>
              </div>
              {inquiry.status === "NEW" && (
                <span aria-label={inquiry.status} className="size-2 shrink-0 rounded-full bg-brand" />
              )}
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
