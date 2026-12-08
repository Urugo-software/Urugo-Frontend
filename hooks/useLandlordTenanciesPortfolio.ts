"use client";

import { useState } from "react";
import type { LandlordRenterLeaseStatus } from "@/api/landlord-renters.api";
import { useLandlordLeases } from "@/hooks/query/landlord-leases.hooks";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import type { ViewMode } from "@/utils/portfolio-layout";

export const TENANCIES_PER_PAGE = 6;

export type PortfolioStatusFilter = "ALL" | LandlordRenterLeaseStatus;

export function useLandlordTenanciesPortfolio() {
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<PortfolioStatusFilter>("ALL");
  const [currentPage, setCurrentPage] = useState(1);

  const debouncedSearch = useDebouncedValue(search.trim(), 300);

  const leasesQuery = useLandlordLeases({
    page: currentPage,
    limit: TENANCIES_PER_PAGE,
    ...(statusFilter !== "ALL" ? { status: statusFilter } : {}),
    ...(debouncedSearch ? { search: debouncedSearch } : {}),
  });

  const leases = leasesQuery.data?.leases ?? [];
  const pagination = leasesQuery.data?.pagination ?? {
    total: 0,
    page: currentPage,
    limit: TENANCIES_PER_PAGE,
    totalPages: 0,
  };

  const hasFilters = Boolean(search.trim()) || statusFilter !== "ALL";

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setCurrentPage(1);
  };

  const handleStatusChange = (value: PortfolioStatusFilter) => {
    setStatusFilter(value);
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("ALL");
    setCurrentPage(1);
  };

  return {
    viewMode,
    setViewMode,
    search,
    statusFilter,
    currentPage,
    setCurrentPage,
    leases,
    pagination,
    hasFilters,
    isLoading: leasesQuery.isLoading,
    isError: leasesQuery.isError,
    refetch: leasesQuery.refetch,
    handleSearchChange,
    handleStatusChange,
    clearFilters,
  };
}
