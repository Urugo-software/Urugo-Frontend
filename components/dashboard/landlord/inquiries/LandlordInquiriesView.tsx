"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import toast from "react-hot-toast";
import { useLandlordWorkspace } from "@/store/landlord-workspace.store";
import type { InquiryStatus } from "@/types/landlord";
import { paginateItems } from "@/utils/pagination";
import { InquiryFilters } from "./InquiryFilters";
import { InquiryPageHeader } from "./InquiryPageHeader";
import { InquiryResults } from "./InquiryResults";

const ITEMS_PER_PAGE = 5;

export function LandlordInquiriesView() {
  const t = useTranslations("landlord.inquiries");
  const {
    inquiries,
    contactVisibility,
    profile,
    replyToInquiry,
    updateInquiryStatus,
  } = useLandlordWorkspace();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | InquiryStatus>(
    "All",
  );
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(
    inquiries[0]?.id ?? null,
  );

  const filteredInquiries = useMemo(() => {
    const query = search.trim().toLowerCase();
    return inquiries.filter((inquiry) => {
      const matchesStatus =
        statusFilter === "All" || inquiry.status === statusFilter;
      const matchesQuery =
        !query ||
        [
          inquiry.senderName,
          inquiry.propertyName,
          inquiry.message,
          inquiry.senderPhone,
        ].some((value) => value.toLowerCase().includes(query));
      return matchesStatus && matchesQuery;
    });
  }, [inquiries, search, statusFilter]);

  const pagination = paginateItems(
    filteredInquiries,
    currentPage,
    ITEMS_PER_PAGE,
  );
  const activeInquiry =
    filteredInquiries.find((inquiry) => inquiry.id === selectedId) ??
    pagination.items[0] ??
    null;

  const handleReply = (message: string) => {
    if (!activeInquiry) return;
    replyToInquiry(activeInquiry.id, message);
    toast.success(t("toastReplySent", { name: activeInquiry.senderName }));
  };

  const handleToggleArchive = () => {
    if (!activeInquiry) return;
    const nextStatus =
      activeInquiry.status === "Archived" ? "New" : "Archived";
    updateInquiryStatus(activeInquiry.id, nextStatus);
    toast.success(
      nextStatus === "Archived" ? t("toastArchived") : t("toastReopened"),
    );
  };

  return (
    <div className="min-h-0 flex-1 space-y-6 overflow-y-auto p-4 pb-16 sm:p-8 sm:pb-20 md:p-10 md:pb-24">
      <InquiryPageHeader
        contactVisibility={contactVisibility}
        profile={profile}
      />

      <InquiryFilters
        search={search}
        status={statusFilter}
        onSearchChange={(value) => {
          setSearch(value);
          setCurrentPage(1);
        }}
        onStatusChange={(value) => {
          setStatusFilter(value);
          setCurrentPage(1);
        }}
      />

      <InquiryResults
        inquiries={pagination.items}
        activeInquiry={activeInquiry}
        search={search}
        statusFilter={statusFilter}
        currentPage={pagination.page}
        totalPages={pagination.totalPages}
        totalItems={pagination.totalItems}
        itemsPerPage={ITEMS_PER_PAGE}
        onSelect={setSelectedId}
        onPageChange={setCurrentPage}
        onClearFilters={() => {
          setSearch("");
          setStatusFilter("All");
        }}
        onToggleArchive={handleToggleArchive}
        onSendReply={handleReply}
      />
    </div>
  );
}
