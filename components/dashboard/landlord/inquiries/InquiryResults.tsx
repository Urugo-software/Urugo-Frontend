import { useTranslations } from "next-intl";
import { MessageSquare } from "lucide-react";
import { EmptyStateBox } from "@/components/shared/EmptyStateBox";
import { Button } from "@/components/ui/button";
import type { LandlordInquiry, InquiryStatus } from "@/types/landlord";
import { InquiryDetailPanel } from "./InquiryDetailPanel";
import { InquiryList } from "./InquiryList";

interface InquiryResultsProps {
  inquiries: LandlordInquiry[];
  activeInquiry: LandlordInquiry | null;
  search: string;
  statusFilter: "All" | InquiryStatus;
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  onSelect: (id: string) => void;
  onPageChange: (page: number) => void;
  onClearFilters: () => void;
  onToggleArchive: () => void;
  onSendReply: (message: string) => void;
}

export function InquiryResults({
  inquiries,
  activeInquiry,
  search,
  statusFilter,
  currentPage,
  totalPages,
  totalItems,
  itemsPerPage,
  onSelect,
  onPageChange,
  onClearFilters,
  onToggleArchive,
  onSendReply,
}: InquiryResultsProps) {
  const t = useTranslations("landlord.inquiries");

  if (inquiries.length === 0) {
    return (
      <EmptyStateBox
        icon={MessageSquare}
        title={t("emptyTitle")}
        description={t("emptyDesc")}
        action={
          search || statusFilter !== "All" ? (
            <Button
              type="button"
              variant="outline"
              className="cursor-pointer rounded-none"
              onClick={onClearFilters}
            >
              {t("clearFilters")}
            </Button>
          ) : undefined
        }
      />
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-5">
      <InquiryList
        inquiries={inquiries}
        selectedId={activeInquiry?.id ?? null}
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={totalItems}
        itemsPerPage={itemsPerPage}
        onSelect={onSelect}
        onPageChange={onPageChange}
      />
      {activeInquiry && (
        <InquiryDetailPanel
          inquiry={activeInquiry}
          onToggleArchive={onToggleArchive}
          onSendReply={onSendReply}
        />
      )}
    </div>
  );
}
