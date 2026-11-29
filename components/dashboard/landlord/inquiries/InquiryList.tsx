import { useLocale, useTranslations } from "next-intl";
import { Pagination } from "@/components/shared/Pagination";
import { StatusBadge, type StatusTone } from "@/components/shared/StatusBadge";
import { localizeRelativeTime } from "@/i18n/display-format";
import type { AppLocale } from "@/i18n/config";
import type { LandlordInquiry, InquiryStatus } from "@/types/landlord";

const SEED_INQUIRY_IDS = new Set(["inq-101", "inq-102", "inq-103"]);
const TONE: Record<InquiryStatus, StatusTone> = {
  New: "info",
  Replied: "success",
  Archived: "neutral",
};

interface InquiryListProps {
  inquiries: LandlordInquiry[];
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
  const tSeed = useTranslations("landlord.seed.inquiries");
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
            className={`w-full cursor-pointer border p-4 text-left transition-colors ${
              selected
                ? "border-brand-blue/40 bg-brand-tint/30"
                : "border-line bg-white hover:bg-surface/40"
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <span className="truncate text-[15px] capitalize tracking-wide font-bold text-ink">
                {inquiry.senderName}
              </span>
              <StatusBadge label={inquiry.status} tone={TONE[inquiry.status]} />
            </div>
            <p className="my-2 truncate text-xs font-medium text-body ">
              {inquiry.propertyName}
            </p>
            <p className="mt-1.5 line-clamp-2 text-xs  tracking-wide text-body">
              {SEED_INQUIRY_IDS.has(inquiry.id)
                ? tSeed(`${inquiry.id}.message`)
                : inquiry.message}
            </p>
            <p className="mt-2 text-[11px] text-faint">
              {localizeRelativeTime(inquiry.createdAt, locale)}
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
