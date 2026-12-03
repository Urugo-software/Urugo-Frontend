"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Pagination } from "@/components/shared/Pagination";
import SectionLoading from "@/components/shared/SectionLoading";
import { Button } from "@/components/ui/button";
import { useGroupDetails } from "@/hooks/useGroupDetails";
import { formatPropertyRent } from "@/utils/format";
import { paginateItems } from "@/utils/pagination";
import {
  GroupBreadcrumb,
  GroupEmptyState,
  GroupHeroHeader,
  GroupSummaryStats,
} from "./group-details";
import { GroupDialog } from "./GroupDialog";
import {
  PropertiesToolbar,
  type PropertySortOrder,
} from "./PropertiesToolbar";
import { EagerCoverContext } from "./PropertyCover";
import { PropertyList } from "./PropertyList";
import { useMembershipControls } from "./membership/useMembershipControls";

const ITEMS_PER_PAGE = 6;

export function GroupDetails({ id }: { id: string }) {
  const t = useTranslations("landlord.properties");
  const tPages = useTranslations("landlord.pages");
  const tCommon = useTranslations("common.states");
  const tStatuses = useTranslations("landlord.properties.statuses");
  const router = useRouter();
  const mainRef = useRef<HTMLElement>(null);
  const [sortBy, setSortBy] = useState<PropertySortOrder>("default");
  const [currentPage, setCurrentPage] = useState(1);

  const {
    group,
    allMembers,
    filteredMembers,
    isLoading,
    isError,
    refetch,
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
  } = useGroupDetails(id);

  const membership = useMembershipControls();
  const sortedMembers = useMemo(() => {
    if (sortBy === "default") return filteredMembers;
    return [...filteredMembers].sort((a, b) => {
      if (sortBy === "name") return a.name.localeCompare(b.name);
      const rentA = formatPropertyRent(a) ?? 0;
      const rentB = formatPropertyRent(b) ?? 0;
      return sortBy === "rent-desc" ? rentB - rentA : rentA - rentB;
    });
  }, [filteredMembers, sortBy]);

  if (isLoading) {
    return (
      <main className="min-h-0 flex-1 overflow-y-auto bg-surface/30 p-4 sm:p-8 md:p-10">
        <SectionLoading message={tPages("loadingProperties")} />
      </main>
    );
  }

  if (isError) {
    return (
      <main className="min-h-0 flex-1 space-y-4 overflow-y-auto bg-surface/30 p-4 sm:p-8 md:p-10">
        <p role="alert" className="text-sm text-body">{tCommon("errorDefault")}</p>
        <Button type="button" variant="outline" onClick={() => void refetch()}>
          {tPages("error.tryAgain")}
        </Button>
      </main>
    );
  }

  const {
    items: paginatedMembers,
    page,
    totalPages,
    totalItems,
  } = paginateItems(sortedMembers, currentPage, ITEMS_PER_PAGE);

  if (!group) {
    return (
      <main className="min-h-0 flex-1 space-y-6 overflow-y-auto bg-surface/30 p-4 pb-16 sm:p-8 md:p-10">
        <GroupBreadcrumb currentLabel={t("groupNotFoundBreadcrumb")} />
        <GroupEmptyState variant="not-found" />
      </main>
    );
  }

  const displayGroup = {
    ...group,
    location: group.location ?? allMembers[0]?.location,
    coverImage:
      group.coverImage ?? allMembers.find((member) => member.image)?.image,
  };

  return (
    <main
      ref={mainRef}
      className="min-h-0 flex-1 space-y-6 overflow-y-auto bg-surface/30 p-4 pb-16 sm:p-8 md:p-10"
    >
      <GroupBreadcrumb currentLabel={group.name} />

      <GroupHeroHeader
        group={displayGroup}
        propertyCount={allMembers.length}
        addPropertiesAction={membership.addButton(group)}
        onGroupAction={(kind) => setDialogRequest({ kind, group })}
      />

      <GroupSummaryStats
        propertyCount={allMembers.length}
      />

      <section aria-labelledby="group-properties-heading" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <h2
              id="group-properties-heading"
              className="text-xl font-semibold text-ink"
            >
              {t("propertiesInGroupHeading")}
            </h2>
            <span className="border border-line bg-white px-2 py-0.5 font-ibm text-xs font-semibold text-body">
              {hasActiveFilters
                ? `${filteredMembers.length} / ${allMembers.length}`
                : allMembers.length}
            </span>
          </div>
        </div>

        {allMembers.length > 0 && (
          <PropertiesToolbar
            searchTerm={searchTerm}
            onSearchChange={(val) => {
              setSearchTerm(val);
              setCurrentPage(1);
            }}
            searchLabel={t("searchGroupPropertiesLabel")}
            filterStatus={filterStatus}
            onFilterChange={(val) => {
              setFilterStatus(val);
              setCurrentPage(1);
            }}
            filterOptions={{
              all: tStatuses("all"),
              Published: tStatuses("Published"),
              Draft: tStatuses("Draft"),
              Paused: tStatuses("Paused"),
              Rented: tStatuses("Rented"),
              Archived: tStatuses("Archived"),
            }}
            sortBy={sortBy}
            onSortChange={(val) => {
              setSortBy(val);
              setCurrentPage(1);
            }}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            groupOrder="custom"
            onOrderChange={() => {}}
            showGroupOrder={false}
          />
        )}

        {allMembers.length === 0 ? (
          <GroupEmptyState
            variant="empty-group"
            action={membership.addButton(group)}
          />
        ) : filteredMembers.length === 0 ? (
          <GroupEmptyState
            variant="no-matches"
            onClearFilters={() => {
              clearFilters();
              setSortBy("default");
              setCurrentPage(1);
            }}
          />
        ) : (
          <EagerCoverContext.Provider value={paginatedMembers[0]?.image}>
            <PropertyList
              properties={paginatedMembers}
              mode={viewMode}
              renderMembershipActions={membership.propertyMenu}
            />
            <Pagination
              currentPage={page}
              totalPages={totalPages}
              totalItems={totalItems}
              itemsPerPage={ITEMS_PER_PAGE}
              itemLabel={t("paginationLabel")}
              onPageChange={(nextPage) => {
                setCurrentPage(nextPage);
                mainRef.current?.scrollTo({ top: 0, behavior: "smooth" });
              }}
            />
          </EagerCoverContext.Provider>
        )}
      </section>

      {dialogRequest && (
        <GroupDialog
          request={dialogRequest}
          returnFocusId={`group-details-menu-${group.id}`}
          coverOptions={allMembers.flatMap((member) =>
            (member.verifiedMedia ?? []).map((asset, index) => ({
              url: asset.secureUrl,
              label: `${member.name} — ${index + 1}`,
            })),
          )}
          onClose={() => setDialogRequest(null)}
          onDeleted={() => router.push("/landlord/properties")}
        />
      )}
      {membership.dialog}
    </main>
  );
}
