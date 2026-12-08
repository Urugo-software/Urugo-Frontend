"use client";

import Link from "next/link";
import { useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ScrollText } from "lucide-react";
import { useTranslations } from "next-intl";
import { EmptyStateBox } from "@/components/shared/EmptyStateBox";
import { Pagination } from "@/components/shared/Pagination";
import SectionLoading from "@/components/shared/SectionLoading";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  TENANCIES_PER_PAGE,
  useLandlordTenanciesPortfolio,
} from "@/hooks/useLandlordTenanciesPortfolio";
import { cn } from "@/lib/utils";
import { TenanciesPortfolioToolbar } from "./TenanciesPortfolioToolbar";
import { TenancyListCard } from "./TenancyListCard";

export function TenanciesPortfolioView() {
  const t = useTranslations("landlord.tenancies.portfolio");
  const topRef = useRef<HTMLDivElement>(null);
  const state = useLandlordTenanciesPortfolio();

  const handlePageChange = (nextPage: number) => {
    state.setCurrentPage(nextPage);
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div ref={topRef} className="space-y-6">
      <TenanciesPortfolioToolbar
        search={state.search}
        statusFilter={state.statusFilter}
        viewMode={state.viewMode}
        onSearchChange={state.handleSearchChange}
        onStatusChange={state.handleStatusChange}
        onViewModeChange={state.setViewMode}
      />

      {state.isLoading ? (
        <SectionLoading />
      ) : state.isError ? (
        <div role="alert" className="border border-rose-200 bg-rose-50 p-6 text-sm text-rose-800">
          <p>{t("loadError")}</p>
          <Button type="button" variant="outline" className="mt-3 rounded-none" onClick={() => void state.refetch()}>
            {t("retry")}
          </Button>
        </div>
      ) : state.leases.length === 0 ? (
        <EmptyStateBox
          icon={ScrollText}
          title={state.hasFilters ? t("emptyFilteredTitle") : t("emptyDefaultTitle")}
          description={state.hasFilters ? t("emptyFilteredDesc") : t("emptyDefaultDesc")}
          action={
            state.hasFilters ? (
              <Button type="button" variant="outline" className="cursor-pointer rounded-none" onClick={state.clearFilters}>
                {t("clearFilters")}
              </Button>
            ) : (
              <Link href="/landlord/renters/add" className={cn(buttonVariants({ variant: "default" }), "rounded-none")}>
                {t("addRenter")}
              </Link>
            )
          }
        />
      ) : (
        <>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={`${state.pagination.page}-${state.viewMode}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className={
                state.viewMode === "grid"
                  ? "grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3"
                  : "grid grid-cols-1 gap-4"
              }
            >
              {state.leases.map((lease) => (
                <TenancyListCard key={lease.id} lease={lease} viewMode={state.viewMode} />
              ))}
            </motion.div>
          </AnimatePresence>

          <Pagination
            currentPage={state.pagination.page}
            totalPages={state.pagination.totalPages}
            totalItems={state.pagination.total}
            itemsPerPage={TENANCIES_PER_PAGE}
            itemLabel={t("paginationLabel")}
            onPageChange={handlePageChange}
          />
        </>
      )}
    </div>
  );
}
