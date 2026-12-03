import { useMemo, useState } from "react";
import { useLandlordPropertyGroupDetail } from "@/hooks/query/landlord-properties.hooks";
import type { GroupDialogRequest } from "@/components/dashboard/landlord/properties/GroupDialog";
import type { ViewMode } from "@/utils/portfolio-layout";

export function useGroupDetails(id: string) {
  const query = useLandlordPropertyGroupDetail(id);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [dialogRequest, setDialogRequest] = useState<GroupDialogRequest | null>(
    null,
  );

  const group = query.data?.group;
  const allMembers = query.data?.items ?? [];
  const queryText = searchTerm.trim().toLocaleLowerCase();

  const filteredMembers = useMemo(
    () =>
      allMembers.filter((property) => {
        const matchesSearch =
          !queryText ||
          property.name.toLocaleLowerCase().includes(queryText) ||
          property.location.toLocaleLowerCase().includes(queryText);
        const matchesStatus =
          filterStatus === "all" || property.listingStatus === filterStatus;
        return matchesSearch && matchesStatus;
      }),
    [allMembers, filterStatus, queryText],
  );

  const hasActiveFilters = Boolean(queryText) || filterStatus !== "all";

  function clearFilters() {
    setSearchTerm("");
    setFilterStatus("all");
  }

  return {
    group,
    allMembers,
    filteredMembers,
    isLoading: query.isLoading,
    isError: query.isError,
    refetch: query.refetch,
    searchTerm,
    setSearchTerm,
    filterStatus,
    setFilterStatus,
    viewMode,
    setViewMode,
    hasActiveFilters,
    clearFilters,
    dialogRequest,
    setDialogRequest,
  };
}
