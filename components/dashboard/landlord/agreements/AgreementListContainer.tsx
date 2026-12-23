"use client";

import { useMemo, useState } from "react";
import { FolderOpen } from "lucide-react";
import { useTranslations } from "next-intl";
import { mapLeaseAgreementDtoToAgreement } from "@/api/lease-agreements.api";
import { EmptyStateBox } from "@/components/shared/EmptyStateBox";
import { Pagination } from "@/components/shared/Pagination";
import SectionError from "@/components/shared/SectionError";
import SectionLoading from "@/components/shared/SectionLoading";
import { Button } from "@/components/ui/button";
import { useLandlordLeaseAgreements } from "@/hooks/query/lease-agreements.hooks";
import type { AgreementFilterTab } from "@/types/agreement.types";
import { paginateItems } from "@/utils/pagination";
import { AgreementsPageHeader } from "./AgreementsPageHeader";
import { CreateTemplateModal } from "./CreateTemplateModal";
import { TemplateCardsSection } from "./TemplateCardsSection";
import { AgreementFolderGrid, AgreementListToolbar, filterAgreements } from "./list";

const AGREEMENTS_PER_PAGE = 8;

export function AgreementListContainer() {
  const t = useTranslations("landlord.agreements");
  const agreementsQuery = useLandlordLeaseAgreements();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<AgreementFilterTab>("all");
  const [page, setPage] = useState(1);
  const [isCreateTemplateOpen, setIsCreateTemplateOpen] = useState(false);

  const agreements = useMemo(
    () => (agreementsQuery.data ?? []).map(mapLeaseAgreementDtoToAgreement),
    [agreementsQuery.data],
  );
  const filteredAgreements = useMemo(
    () => filterAgreements(agreements, activeTab, searchQuery),
    [agreements, activeTab, searchQuery],
  );
  const paginated = useMemo(
    () => paginateItems(filteredAgreements, page, AGREEMENTS_PER_PAGE),
    [filteredAgreements, page],
  );
  const hasActiveFilters = activeTab !== "all" || searchQuery.trim() !== "";

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <AgreementsPageHeader onNewAgreement={() => setIsCreateTemplateOpen(true)} />
      <TemplateCardsSection onCreateTemplate={() => setIsCreateTemplateOpen(true)} />

      <section className="space-y-5 border-t border-line pt-6">
        <AgreementListToolbar
          searchQuery={searchQuery}
          onSearchChange={(val) => { setSearchQuery(val); setPage(1); }}
          activeTab={activeTab}
          onTabChange={(tab) => { setActiveTab(tab); setPage(1); }}
          totalCount={filteredAgreements.length}
        />

        {agreementsQuery.isLoading ? (
          <SectionLoading message={t("templates.loading")} />
        ) : agreementsQuery.isError ? (
          <SectionError
            message={t("list.loadError")}
            onRetry={() => void agreementsQuery.refetch()}
          />
        ) : filteredAgreements.length === 0 ? (
          <EmptyStateBox
            icon={FolderOpen}
            title={t("list.empty.title")}
            description={hasActiveFilters ? t("list.empty.filteredDescription") : t("list.empty.defaultDescription")}
            action={
              hasActiveFilters ? (
                <Button type="button" variant="outline" onClick={() => { setActiveTab("all"); setSearchQuery(""); setPage(1); }} className="cursor-pointer rounded-none">
                  {t("list.empty.clearFilters")}
                </Button>
              ) : (
                <Button type="button" onClick={() => setIsCreateTemplateOpen(true)} className="cursor-pointer rounded-none bg-ink text-white hover:bg-black">
                  {t("header.newAgreement")}
                </Button>
              )
            }
          />
        ) : (
          <>
            <AgreementFolderGrid agreements={paginated.items} tabKey={activeTab} />
            <Pagination
              currentPage={paginated.page}
              totalPages={paginated.totalPages}
              totalItems={paginated.totalItems}
              itemsPerPage={AGREEMENTS_PER_PAGE}
              itemLabel={t("list.paginationItemLabel")}
              onPageChange={setPage}
            />
          </>
        )}
      </section>

      <CreateTemplateModal open={isCreateTemplateOpen} onClose={() => setIsCreateTemplateOpen(false)} />
    </div>
  );
}
