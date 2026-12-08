"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Pagination } from "@/components/shared/Pagination";
import SectionLoading from "@/components/shared/SectionLoading";
import { Button } from "@/components/ui/button";
import { useLandlordRenters } from "@/hooks/query/landlord-renters.hooks";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { useLandlordDirectoryActions } from "@/hooks/useLandlordDirectoryActions";
import { AddRenterAction } from "./AddRenterAction";
import { CancelRenterRegistrationModal } from "./CancelRenterRegistrationModal";
import { PendingInvitationsList } from "./onboarding/PendingInvitationsList";
import { RenterSearchFilter } from "./RenterSearchFilter";
import { RentersTable } from "./RentersTable";

const ITEMS_PER_PAGE = 6;

export function RentersListContainer() {
  const t = useTranslations("landlord.renters");
  const containerRef = useRef<HTMLDivElement>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const debouncedSearch = useDebouncedValue(searchQuery.trim(), 350);

  const rentersQuery = useLandlordRenters({ page: currentPage, limit: ITEMS_PER_PAGE, search: debouncedSearch || undefined });
  const actions = useLandlordDirectoryActions();

  const renters = rentersQuery.data?.renters ?? [];
  const pagination = rentersQuery.data?.pagination;

  return (
    <div ref={containerRef} className="min-h-0 flex-1 space-y-6 overflow-y-auto bg-surface/30 p-4 pb-16 sm:p-8 sm:pb-20 md:p-10 md:pb-24">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">{t("list.title")}</h2>
          <p className="mt-1 text-sm text-body">{t("list.subtitle")}</p>
        </div>
        <AddRenterAction />
      </div>

      <PendingInvitationsList
        invitations={actions.pendingInvitations}
        cancellingId={actions.cancellingInviteId}
        onCancel={(requestId) => void actions.cancelPendingInvitation(requestId)}
      />

      <div className="border border-line bg-white p-3 shadow-2xs">
        <RenterSearchFilter searchQuery={searchQuery} onSearchChange={(value) => { setSearchQuery(value); setCurrentPage(1); }} />
      </div>

      {rentersQuery.isLoading ? (
        <SectionLoading />
      ) : rentersQuery.isError ? (
        <div role="alert" className="border border-rose-200 bg-rose-50 p-6 text-sm text-rose-800">
          <p>{t("list.loadError")}</p>
          <Button type="button" variant="outline" className="mt-3 rounded-none" onClick={() => rentersQuery.refetch()}>{t("list.retry")}</Button>
        </div>
      ) : (
        <>
          <RentersTable
            renters={renters}
            busyRenterId={actions.isSubmitting ? actions.pendingAction?.renter.id ?? null : null}
            onRequestRemove={(renter) => actions.setPendingAction({ renter, kind: "remove" })}
            onRequestCancelRegistration={(renter) => actions.setPendingAction({ renter, kind: "cancelRegistration" })}
            emptyAction={searchQuery.trim() ? (
              <Button type="button" variant="outline" className="cursor-pointer rounded-none" onClick={() => { setSearchQuery(""); setCurrentPage(1); }}>
                {t("list.clearFilters")}
              </Button>
            ) : undefined}
          />
          <Pagination
            currentPage={pagination?.page ?? currentPage}
            totalPages={pagination?.totalPages ?? 0}
            totalItems={pagination?.total ?? 0}
            itemsPerPage={ITEMS_PER_PAGE}
            itemLabel={t("list.paginationLabel")}
            onPageChange={(nextPage) => { setCurrentPage(nextPage); containerRef.current?.scrollTo({ top: 0, behavior: "smooth" }); }}
          />
        </>
      )}

      <CancelRenterRegistrationModal
        open={Boolean(actions.pendingAction)}
        title={t(actions.isRemove ? "removal.modalTitle" : "detail.cancelModalTitle")}
        description={actions.pendingAction ? t(actions.isRemove ? "removal.modalDesc" : "detail.cancelModalDesc", { name: actions.pendingAction.renter.name }) : ""}
        body={t(actions.isRemove ? "removal.modalBody" : "detail.cancelModalBody")}
        keepLabel={t(actions.isRemove ? "removal.modalKeep" : "detail.cancelModalKeep")}
        confirmLabel={actions.isSubmitting ? t(actions.isRemove ? "removal.removing" : "detail.cancellingRegistration") : t(actions.isRemove ? "removal.modalConfirm" : "detail.cancelModalConfirm")}
        isSubmitting={actions.isSubmitting}
        onClose={() => actions.setPendingAction(null)}
        onConfirm={() => void actions.confirmDirectoryAction()}
      />
    </div>
  );
}
