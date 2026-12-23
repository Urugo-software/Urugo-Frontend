"use client";

import { useTranslations } from "next-intl";
import { MessageSquare } from "lucide-react";
import { EmptyStateBox } from "@/components/shared/EmptyStateBox";
import SectionError from "@/components/shared/SectionError";
import SectionLoading from "@/components/shared/SectionLoading";
import { Button } from "@/components/ui/button";
import type { LandlordInquiryItem } from "@/services/landlord-inquiries.service";
import { InquiryDetailPanel } from "./InquiryDetailPanel";
import { InquiryList } from "./InquiryList";

interface InquiryResultsProps {
  inquiries: LandlordInquiryItem[];
  activeInquiry: LandlordInquiryItem | null;
  isLoading: boolean;
  isError: boolean;
  errorMessage?: string;
  hasActiveFilters: boolean;
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  isUpdatingStatus: boolean;
  isReplying: boolean;
  onRetry: () => void;
  onSelect: (id: string) => void;
  onPageChange: (page: number) => void;
  onClearFilters: () => void;
  onMarkRead: (id: string) => Promise<void>;
  onArchive: (id: string) => Promise<void>;
  onSendReply: (
    id: string,
    message: string,
    idempotencyKey: string,
  ) => Promise<void>;
}

export function InquiryResults({
  inquiries,
  activeInquiry,
  isLoading,
  isError,
  errorMessage,
  hasActiveFilters,
  currentPage,
  totalPages,
  totalItems,
  itemsPerPage,
  isUpdatingStatus,
  isReplying,
  onRetry,
  onSelect,
  onPageChange,
  onClearFilters,
  onMarkRead,
  onArchive,
  onSendReply,
}: InquiryResultsProps) {
  const t = useTranslations("landlord.inquiries");

  if (isLoading) return <SectionLoading message={t("loadingInquiries")} />;
  if (isError) return <SectionError message={errorMessage} onRetry={onRetry} />;

  if (inquiries.length === 0) {
    return (
      <EmptyStateBox
        icon={MessageSquare}
        title={t("emptyTitle")}
        description={t("emptyDesc")}
        action={
          hasActiveFilters ? (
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
    <div className="grid grid-cols-1 overflow-hidden border border-line bg-white shadow-2xs lg:grid-cols-[320px_minmax(0,1fr)] lg:divide-x lg:divide-line">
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
          isUpdatingStatus={isUpdatingStatus}
          isReplying={isReplying}
          onMarkRead={onMarkRead}
          onArchive={onArchive}
          onSendReply={onSendReply}
        />
      )}
    </div>
  );
}
