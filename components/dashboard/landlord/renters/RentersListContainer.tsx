"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Pagination } from "@/components/shared/Pagination";
import SectionLoading from "@/components/shared/SectionLoading";
import { Button } from "@/components/ui/button";
import { useLandlordRenters } from "@/hooks/query/landlord-renters.hooks";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { AddRenterAction } from "./AddRenterAction";
import { RenterSearchFilter } from "./RenterSearchFilter";
import { RentersTable } from "./RentersTable";

const ITEMS_PER_PAGE = 6;
const SEARCH_DEBOUNCE_MS = 350;

export function RentersListContainer() {
  const t = useTranslations("landlord.renters.list");
  const containerRef = useRef<HTMLDivElement>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const debouncedSearch = useDebouncedValue(
    searchQuery.trim(),
    SEARCH_DEBOUNCE_MS,
  );

  const rentersQuery = useLandlordRenters({
    page: currentPage,
    limit: ITEMS_PER_PAGE,
    search: debouncedSearch || undefined,
  });

  const renters = rentersQuery.data?.renters ?? [];
  const pagination = rentersQuery.data?.pagination;
  const hasSearch = Boolean(searchQuery.trim());

  return (
    <div
      ref={containerRef}
      className="min-h-0 flex-1 space-y-6 overflow-y-auto bg-surface/30 p-4 pb-16 sm:p-8 sm:pb-20 md:p-10 md:pb-24"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            {t("title")}
          </h2>
          <p className="mt-1 text-sm text-body">{t("subtitle")}</p>
        </div>
        <AddRenterAction />
      </div>

      <div className="flex flex-col gap-3 border border-line bg-white p-3 shadow-2xs lg:flex-row lg:items-center">
        <div className="w-full lg:flex-1">
          <RenterSearchFilter
            searchQuery={searchQuery}
            onSearchChange={(value) => {
              setSearchQuery(value);
              setCurrentPage(1);
            }}
          />
        </div>
      </div>

      {rentersQuery.isLoading ? (
        <SectionLoading />
      ) : rentersQuery.isError ? (
        <div
          role="alert"
          className="border border-rose-200 bg-rose-50 p-6 text-sm text-rose-800"
        >
          <p>{t("loadError")}</p>
          <Button
            type="button"
            variant="outline"
            className="mt-3 rounded-none"
            onClick={() => rentersQuery.refetch()}
          >
            {t("retry")}
          </Button>
        </div>
      ) : (
        <>
          <RentersTable
            renters={renters}
            emptyAction={
              hasSearch ? (
                <Button
                  type="button"
                  variant="outline"
                  className="cursor-pointer rounded-none"
                  onClick={() => {
                    setSearchQuery("");
                    setCurrentPage(1);
                  }}
                >
                  {t("clearFilters")}
                </Button>
              ) : undefined
            }
          />

          <Pagination
            currentPage={pagination?.page ?? currentPage}
            totalPages={pagination?.totalPages ?? 0}
            totalItems={pagination?.total ?? 0}
            itemsPerPage={ITEMS_PER_PAGE}
            itemLabel={t("paginationLabel")}
            onPageChange={(nextPage) => {
              setCurrentPage(nextPage);
              containerRef.current?.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        </>
      )}
    </div>
  );
}
