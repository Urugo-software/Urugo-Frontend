"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import toast from "react-hot-toast";
import {
  useLandlordInquiries,
  useReplyToLandlordInquiry,
  useUpdateLandlordInquiryStatus,
} from "@/hooks/query/landlord-inquiries.hooks";
import { useLandlordPropertyCollection } from "@/hooks/query/landlord-properties.hooks";
import { useLandlordWorkspace } from "@/store/landlord-workspace.store";
import { InquiryFilters, type InquiryFilterStatus } from "./InquiryFilters";
import { InquiryPageHeader } from "./InquiryPageHeader";
import { InquiryResults } from "./InquiryResults";

const ITEMS_PER_PAGE = 15;

export function LandlordInquiriesView() {
  const t = useTranslations("landlord.inquiries");
  const contactVisibility = useLandlordWorkspace((s) => s.contactVisibility);
  const profile = useLandlordWorkspace((s) => s.profile);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<InquiryFilterStatus>("ALL");
  const [propertyIdFilter, setPropertyIdFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const inquiriesQuery = useLandlordInquiries({
    page: currentPage,
    limit: ITEMS_PER_PAGE,
    ...(statusFilter !== "ALL" ? { status: statusFilter } : {}),
    ...(propertyIdFilter ? { propertyId: propertyIdFilter } : {}),
  });

  const propertiesQuery = useLandlordPropertyCollection();
  const statusMutation = useUpdateLandlordInquiryStatus();
  const replyMutation = useReplyToLandlordInquiry();

  const propertyOptions = useMemo(
    () =>
      (propertiesQuery.data ?? []).map((property) => ({
        id: property.id,
        title: property.name,
      })),
    [propertiesQuery.data],
  );

  const filteredInquiries = useMemo(() => {
    const items = inquiriesQuery.data?.inquiries ?? [];
    const query = search.trim().toLowerCase();
    if (!query) return items;

    return items.filter((inquiry) =>
      [
        inquiry.visitorName,
        inquiry.propertyTitle,
        inquiry.propertyLocation ?? "",
        inquiry.message,
        inquiry.visitorPhone ?? "",
        inquiry.visitorEmail ?? "",
      ].some((value) => value.toLowerCase().includes(query)),
    );
  }, [inquiriesQuery.data?.inquiries, search]);

  const activeInquiry =
    filteredInquiries.find((inquiry) => inquiry.id === selectedId) ??
    filteredInquiries[0] ??
    null;

  const pagination = inquiriesQuery.data?.pagination ?? {
    total: 0,
    page: currentPage,
    limit: ITEMS_PER_PAGE,
    totalPages: 1,
  };

  const handleMarkRead = async (id: string) => {
    try {
      await statusMutation.mutateAsync({ id, status: "READ" });
      toast.success(t("toastMarkedRead"));
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : t("actionError"),
      );
      throw error;
    }
  };

  const handleArchive = async (id: string) => {
    try {
      await statusMutation.mutateAsync({ id, status: "ARCHIVED" });
      toast.success(t("toastArchived"));
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : t("actionError"),
      );
      throw error;
    }
  };

  const handleReply = async (id: string, message: string) => {
    try {
      await replyMutation.mutateAsync({ id, message });
      const targetName =
        activeInquiry?.id === id ? activeInquiry.visitorName : "";
      toast.success(t("toastReplySent", { name: targetName }));
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : t("actionError"),
      );
      throw error;
    }
  };

  const errorMessage =
    inquiriesQuery.error instanceof Error
      ? inquiriesQuery.error.message
      : undefined;

  return (
    <div className="min-h-0 flex-1 space-y-6 overflow-y-auto p-4 pb-16 sm:p-8 sm:pb-20 md:p-10 md:pb-24">
      <InquiryPageHeader
        contactVisibility={contactVisibility}
        profile={profile}
      />

      <InquiryFilters
        search={search}
        status={statusFilter}
        propertyId={propertyIdFilter}
        properties={propertyOptions}
        onSearchChange={setSearch}
        onStatusChange={(value) => {
          setStatusFilter(value);
          setCurrentPage(1);
        }}
        onPropertyChange={(value) => {
          setPropertyIdFilter(value);
          setCurrentPage(1);
        }}
      />

      <InquiryResults
        inquiries={filteredInquiries}
        activeInquiry={activeInquiry}
        isLoading={inquiriesQuery.isLoading}
        isError={inquiriesQuery.isError}
        errorMessage={errorMessage}
        hasActiveFilters={Boolean(
          search.trim() || statusFilter !== "ALL" || propertyIdFilter,
        )}
        statusFilter={statusFilter}
        currentPage={pagination.page}
        totalPages={pagination.totalPages}
        totalItems={pagination.total}
        itemsPerPage={pagination.limit}
        isUpdatingStatus={statusMutation.isPending}
        isReplying={replyMutation.isPending}
        onRetry={() => void inquiriesQuery.refetch()}
        onSelect={setSelectedId}
        onPageChange={setCurrentPage}
        onClearFilters={() => {
          setSearch("");
          setStatusFilter("ALL");
          setPropertyIdFilter("");
          setCurrentPage(1);
        }}
        onMarkRead={handleMarkRead}
        onArchive={handleArchive}
        onSendReply={handleReply}
      />
    </div>
  );
}
