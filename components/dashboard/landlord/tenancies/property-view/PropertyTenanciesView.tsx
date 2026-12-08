"use client";

import Link from "next/link";
import { useRef } from "react";
import { Building2, SearchX, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { EmptyStateBox } from "@/components/shared/EmptyStateBox";
import { Pagination } from "@/components/shared/Pagination";
import SectionLoading from "@/components/shared/SectionLoading";
import { Button, buttonVariants } from "@/components/ui/button";
import { PROPERTY_UNITS_PER_PAGE, usePropertyTenancies } from "@/hooks/usePropertyTenancies";
import { cn } from "@/lib/utils";
import { PropertyTenancyBreadcrumb } from "./PropertyTenancyBreadcrumb";
import { PropertyTenancyHero } from "./PropertyTenancyHero";
import { PropertyTenancyStats } from "./PropertyTenancyStats";
import { PropertyUnitCard } from "./PropertyUnitCard";
import { PropertyUnitsToolbar } from "./PropertyUnitsToolbar";
import { SinglePropertyLeaseCard } from "./SinglePropertyLeaseCard";

export function PropertyTenanciesView({ propertyId, initialUnitId }: { propertyId: string; initialUnitId?: string }) {
  const t = useTranslations("landlord.tenancies.propertyView");
  const unitsSectionRef = useRef<HTMLElement>(null);
  const state = usePropertyTenancies(propertyId, initialUnitId);

  if (state.isLoading) {
    return <SectionLoading />;
  }

  if (state.isError || !state.property) {
    return (
      <div className="space-y-6">
        <PropertyTenancyBreadcrumb currentLabel={t("propertyNotFound")} />
        <EmptyStateBox
          icon={Building2}
          title={t("propertyNotFound")}
          description={t("propertyNotFoundDesc")}
          action={
            <div className="flex flex-wrap items-center justify-center gap-2">
              <Link href="/landlord/properties" className={cn(buttonVariants({ variant: "outline" }), "rounded-none")}>{t("returnToProperties")}</Link>
              <Link href="/landlord/tenancies" className={cn(buttonVariants({ variant: "default" }), "rounded-none")}>{t("viewAllTenancies")}</Link>
            </div>
          }
        />
      </div>
    );
  }

  const canAddRenter = state.isMultiUnit ? state.metrics.vacantUnits > 0 : !state.standaloneActiveLease;

  return (
    <div className="space-y-6">
      <PropertyTenancyBreadcrumb currentLabel={state.property.name} />
      <PropertyTenancyHero property={state.property} totalUnits={state.metrics.totalUnits} occupiedUnits={state.metrics.occupiedUnits} canAddRenter={canAddRenter} />
      {state.isMultiUnit && <PropertyTenancyStats metrics={state.metrics} attentionCount={state.attentionCount} />}

      {state.isMultiUnit ? (
        <section ref={unitsSectionRef} aria-labelledby="property-units-heading" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="property-units-heading" className="text-xl font-semibold text-ink">
              {t("unitsAndLeasesHeading")} ({state.filteredRows.length})
            </h2>
            {state.focusedUnitId && (
              <Button type="button" variant="outline" size="sm" onClick={state.clearFocusedUnit} className="h-8 gap-1 rounded-none text-xs">
                <X aria-hidden="true" className="size-3.5" />
                <span>{t("showAllUnits")}</span>
              </Button>
            )}
          </div>
          {state.rows.length > 0 && (
            <PropertyUnitsToolbar searchTerm={state.searchTerm} unitFilter={state.unitFilter} viewMode={state.viewMode} onSearchChange={state.setSearchTerm} onFilterChange={state.setUnitFilter} onViewModeChange={state.setViewMode} />
          )}
          {state.rows.length === 0 ? (
            <EmptyStateBox icon={Building2} title={t("noUnitsTitle")} description={t("noUnitsDesc")} action={<Link href={`/landlord/properties/${encodeURIComponent(state.property.id)}`} className={cn(buttonVariants({ variant: "default" }), "rounded-none")}>{t("manageProperty")}</Link>} />
          ) : state.filteredRows.length === 0 ? (
            <EmptyStateBox icon={SearchX} title={t("noMatchingUnitsTitle")} description={t("noMatchingUnitsDesc")} action={<Button type="button" variant="outline" className="cursor-pointer rounded-none" onClick={state.clearFilters}>{t("clearFilters")}</Button>} />
          ) : (
            <>
              <div className={state.viewMode === "grid" ? "grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3" : "grid grid-cols-1 gap-4"}>
                {state.paginatedRows.map((row) => (
                  <PropertyUnitCard key={row.unit.id} row={row} propertyId={state.property!.id} isHighlighted={state.focusedUnitId === row.unit.id} viewMode={state.viewMode} />
                ))}
              </div>
              <Pagination
                currentPage={state.page}
                totalPages={state.totalPages}
                totalItems={state.totalItems}
                itemsPerPage={PROPERTY_UNITS_PER_PAGE}
                itemLabel={t("paginationLabel")}
                onPageChange={(next) => {
                  state.setCurrentPage(next);
                  unitsSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
                }}
              />
            </>
          )}
        </section>
      ) : (
        <section aria-labelledby="single-property-lease-heading" className="space-y-4">
          <h2 id="single-property-lease-heading" className="text-xl font-semibold text-ink">{t("currentLeaseHeading")}</h2>
          <SinglePropertyLeaseCard propertyId={state.property.id} activeLease={state.standaloneActiveLease} historicalLeases={state.standaloneHistoricalLeases} />
        </section>
      )}
    </div>
  );
}
