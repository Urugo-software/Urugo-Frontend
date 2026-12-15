"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import toast from "react-hot-toast";
import { useLandlordInquiries, useReplyToLandlordInquiry, useUpdateLandlordInquiryStatus } from "@/hooks/query/landlord-inquiries.hooks";
import { useLandlordPropertyCollection } from "@/hooks/query/landlord-properties.hooks";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { getClampedInquiryPage, resolveInquiryPage, type InquiryPageState } from "@/utils/landlord-inquiries";
import { InquiryFilters, type InquiryFilterStatus } from "./InquiryFilters";
import { InquiryPageHeader } from "./InquiryPageHeader";
import { InquiryResults } from "./InquiryResults";

const ITEMS_PER_PAGE = 15;

export function LandlordInquiriesView() {
  const t = useTranslations("landlord.inquiries");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<InquiryFilterStatus>("ALL");
  const [propertyIdFilter, setPropertyIdFilter] = useState("");
  const [pageState, setPageState] = useState<InquiryPageState>({ page: 1, forSearch: "" });
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const debouncedSearch = useDebouncedValue(search.trim(), 300);
  const currentPage = resolveInquiryPage(pageState, debouncedSearch);

  const inquiriesQuery = useLandlordInquiries({
    page: currentPage,
    limit: ITEMS_PER_PAGE,
    ...(statusFilter !== "ALL" ? { status: statusFilter } : {}),
    ...(propertyIdFilter ? { propertyId: propertyIdFilter } : {}),
    ...(debouncedSearch ? { search: debouncedSearch } : {}),
  });

  const freshTotalPages = !inquiriesQuery.isFetching && !inquiriesQuery.isPlaceholderData
    ? inquiriesQuery.data?.pagination.totalPages
    : undefined;
  const clampedPage = freshTotalPages !== undefined
    ? getClampedInquiryPage(currentPage, freshTotalPages)
    : currentPage;
  if (clampedPage !== currentPage) {
    setPageState({ page: clampedPage, forSearch: debouncedSearch });
  }

  const propertiesQuery = useLandlordPropertyCollection();
  const statusMutation = useUpdateLandlordInquiryStatus();
  const replyMutation = useReplyToLandlordInquiry();

  const propertyOptions = useMemo(
    () => (propertiesQuery.data ?? []).map((p) => ({ id: p.id, title: p.name })),
    [propertiesQuery.data],
  );

  const inquiries = inquiriesQuery.data?.inquiries ?? [];
  const activeInquiry =
    inquiries.find((item) => item.id === selectedId) ?? inquiries[0] ?? null;
  const pagination = inquiriesQuery.data?.pagination ?? {
    total: 0, page: currentPage, limit: ITEMS_PER_PAGE, totalPages: 0,
  };

  const setPage = (page: number) => setPageState({ page, forSearch: debouncedSearch });
  const runAction = async (work: () => Promise<unknown>, successMsg: string) => {
    try { await work(); toast.success(successMsg); } catch (error) {
      toast.error(error instanceof Error ? error.message : t("actionError"));
      throw error;
    }
  };
  const handleMarkRead = (id: string) =>
    runAction(() => statusMutation.mutateAsync({ id, status: "READ" }), t("toastMarkedRead"));
  const handleArchive = (id: string) =>
    runAction(() => statusMutation.mutateAsync({ id, status: "ARCHIVED" }), t("toastArchived"));
  const handleReply = (id: string, message: string, idempotencyKey: string) => {
    const targetName = activeInquiry?.id === id ? activeInquiry.visitorName : "";
    return runAction(
      () => replyMutation.mutateAsync({ id, message, idempotencyKey }),
      t("toastReplySent", { name: targetName }),
    );
  };

  return (
    <div className="min-h-0 flex-1 space-y-6 overflow-y-auto p-4 pb-16 sm:p-8 sm:pb-20 md:p-10 md:pb-24">
      <InquiryPageHeader />
      <InquiryFilters
        search={search}
        status={statusFilter}
        propertyId={propertyIdFilter}
        properties={propertyOptions}
        onSearchChange={setSearch}
        onStatusChange={(val) => { setStatusFilter(val); setPage(1); }}
        onPropertyChange={(val) => { setPropertyIdFilter(val); setPage(1); }}
      />
      <InquiryResults
        inquiries={inquiries}
        activeInquiry={activeInquiry}
        isLoading={inquiriesQuery.isLoading}
        isError={inquiriesQuery.isError}
        errorMessage={inquiriesQuery.error instanceof Error ? inquiriesQuery.error.message : undefined}
        hasActiveFilters={Boolean(debouncedSearch || statusFilter !== "ALL" || propertyIdFilter)}
        currentPage={pagination.page}
        totalPages={pagination.totalPages}
        totalItems={pagination.total}
        itemsPerPage={pagination.limit}
        isUpdatingStatus={statusMutation.isPending}
        isReplying={replyMutation.isPending}
        onRetry={() => void inquiriesQuery.refetch()}
        onSelect={setSelectedId}
        onPageChange={setPage}
        onClearFilters={() => { setSearch(""); setStatusFilter("ALL"); setPropertyIdFilter(""); setPage(1); }}
        onMarkRead={handleMarkRead}
        onArchive={handleArchive}
        onSendReply={handleReply}
      />
    </div>
  );
}
