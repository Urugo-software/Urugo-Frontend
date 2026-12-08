"use client";

import { useMemo, useState } from "react";
import { useLandlordLeases } from "@/hooks/query/landlord-leases.hooks";
import {
  useLandlordPropertyDetail,
  useLandlordPropertyUnits,
} from "@/hooks/query/landlord-properties.hooks";
import {
  isReservingLeaseStatus,
  pairUnitsWithLeases,
  summarizePropertyLeaseMetrics,
} from "@/utils/landlord-tenancies";
import type { ViewMode } from "@/utils/portfolio-layout";

export type PropertyUnitFilter = "all" | "occupied" | "vacant" | "inactive";

export const PROPERTY_UNITS_PER_PAGE = 6;

export function usePropertyTenancies(propertyId: string, initialUnitId?: string) {
  const [unitFilter, setUnitFilter] = useState<PropertyUnitFilter>("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [focusedUnitId, setFocusedUnitId] = useState<string | null>(initialUnitId ?? null);
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [currentPage, setCurrentPage] = useState(1);

  const propertyQuery = useLandlordPropertyDetail(propertyId, Boolean(propertyId));
  const property = propertyQuery.data;
  const isMultiUnit = property?.mode === "MULTI_UNIT";

  const unitsQuery = useLandlordPropertyUnits(propertyId, Boolean(propertyId) && isMultiUnit);
  const leasesQuery = useLandlordLeases(
    { propertyId, page: 1, limit: 50 },
    Boolean(propertyId),
  );

  const units = useMemo(() => unitsQuery.data ?? [], [unitsQuery.data]);
  const leases = useMemo(() => leasesQuery.data?.leases ?? [], [leasesQuery.data?.leases]);

  const rows = useMemo(() => pairUnitsWithLeases(units, leases), [units, leases]);
  const metrics = useMemo(
    () => summarizePropertyLeaseMetrics(rows, leases, isMultiUnit),
    [rows, leases, isMultiUnit],
  );

  const query = searchTerm.trim().toLowerCase();

  const filteredRows = useMemo(
    () =>
      rows.filter(({ unit, activeLease }) => {
        if (focusedUnitId && unit.id !== focusedUnitId) return false;
        const matchesStatus =
          unitFilter === "all" ||
          (unitFilter === "occupied" && activeLease !== null) ||
          (unitFilter === "vacant" && activeLease === null && unit.isActive) ||
          (unitFilter === "inactive" && activeLease === null && !unit.isActive);
        const matchesSearch =
          !query ||
          (unit.displayName?.toLowerCase().includes(query) ?? false) ||
          (unit.floor?.toLowerCase().includes(query) ?? false) ||
          (activeLease?.renter.name.toLowerCase().includes(query) ?? false);
        return matchesStatus && matchesSearch;
      }),
    [rows, focusedUnitId, unitFilter, query],
  );

  const totalItems = filteredRows.length;
  const totalPages = totalItems === 0 ? 0 : Math.ceil(totalItems / PROPERTY_UNITS_PER_PAGE);
  const safePage = totalPages === 0 ? 1 : Math.min(currentPage, totalPages);
  const paginatedRows = filteredRows.slice(
    (safePage - 1) * PROPERTY_UNITS_PER_PAGE,
    safePage * PROPERTY_UNITS_PER_PAGE,
  );

  const standaloneActiveLease = useMemo(
    () => leases.find((lease) => isReservingLeaseStatus(lease.status)) ?? null,
    [leases],
  );
  const standaloneHistoricalLeases = useMemo(
    () => leases.filter((lease) => !isReservingLeaseStatus(lease.status)),
    [leases],
  );

  const attentionCount = useMemo(
    () =>
      leases.filter((l) => l.status === "PENDING" || l.status === "GRACE_PERIOD").length,
    [leases],
  );

  const clearFilters = () => {
    setSearchTerm("");
    setUnitFilter("all");
    setFocusedUnitId(null);
    setCurrentPage(1);
  };

  return {
    property,
    isMultiUnit,
    rows,
    filteredRows,
    paginatedRows,
    metrics,
    attentionCount,
    standaloneActiveLease,
    standaloneHistoricalLeases,
    unitFilter,
    setUnitFilter: (next: PropertyUnitFilter) => {
      setUnitFilter(next);
      setCurrentPage(1);
    },
    searchTerm,
    setSearchTerm: (next: string) => {
      setSearchTerm(next);
      setCurrentPage(1);
    },
    focusedUnitId,
    clearFocusedUnit: () => {
      setFocusedUnitId(null);
      setCurrentPage(1);
    },
    viewMode,
    setViewMode,
    page: safePage,
    totalPages,
    totalItems,
    setCurrentPage,
    hasActiveFilters: unitFilter !== "all" || Boolean(query) || Boolean(focusedUnitId),
    clearFilters,
    isLoading:
      propertyQuery.isLoading ||
      leasesQuery.isLoading ||
      (isMultiUnit && unitsQuery.isLoading),
    isError: propertyQuery.isError || leasesQuery.isError || (isMultiUnit && unitsQuery.isError),
    refetch: () => {
      void propertyQuery.refetch();
      void leasesQuery.refetch();
      if (isMultiUnit) void unitsQuery.refetch();
    },
  };
}
