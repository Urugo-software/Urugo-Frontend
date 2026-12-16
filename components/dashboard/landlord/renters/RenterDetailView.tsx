"use client";

import Link from "next/link";
import { ArrowLeft, FilePlus2, UserX } from "lucide-react";
import { useTranslations } from "next-intl";
import { EmptyStateBox } from "@/components/shared/EmptyStateBox";
import SectionLoading from "@/components/shared/SectionLoading";
import { Button, buttonVariants } from "@/components/ui/button";
import { useLandlordRenter } from "@/hooks/query/landlord-renters.hooks";
import { useRenterDetailActions } from "@/hooks/useRenterDetailActions";
import { cn } from "@/lib/utils";
import { getLandlordRenterErrorStatus } from "@/utils/landlord-renter-error";
import { CancelRenterRegistrationModal } from "./CancelRenterRegistrationModal";
import { RenterDetailHeader } from "./RenterDetailHeader";
import { RenterLeasesSection } from "./RenterLeasesSection";
import { RenterObligationBanner } from "./RenterObligationBanner";
import { RenterProfileInfoCard } from "./RenterProfileInfoCard";

export function RenterDetailView({ renterId }: { renterId: string }) {
  const t = useTranslations("landlord.renters");
  const renterQuery = useLandlordRenter(renterId);
  const renter = renterQuery.data;
  const actions = useRenterDetailActions(renter);

  if (renterQuery.isLoading) {
    return <main className="min-h-0 flex-1 overflow-y-auto bg-surface/30 p-4 pb-16 sm:p-8 md:p-10"><SectionLoading message={t("detail.loading")} /></main>;
  }
  if (renterQuery.isError && getLandlordRenterErrorStatus(renterQuery.error) === 404) {
    return (
      <main className="min-h-0 flex-1 space-y-6 overflow-y-auto bg-surface/30 p-4 pb-16 sm:p-8 md:p-10">
        <EmptyStateBox icon={UserX} title={t("detail.notFoundTitle")} description={t("detail.notFoundDesc")} action={<Link href="/landlord/renters" className={cn(buttonVariants({ variant: "outline" }), "rounded-none")}>{t("backToRenters")}</Link>} />
      </main>
    );
  }
  if (renterQuery.isError || !renter) {
    return (
      <main className="min-h-0 flex-1 space-y-6 overflow-y-auto bg-surface/30 p-4 pb-16 sm:p-8 md:p-10">
        <div role="alert" className="border border-rose-200 bg-rose-50 p-6 text-sm text-rose-800">
          <p>{t("detail.loadError")}</p>
          <Button type="button" variant="outline" className="mt-3 rounded-none" onClick={() => renterQuery.refetch()}>{t("detail.retry")}</Button>
        </div>
      </main>
    );
  }

  const isActivate = actions.leaseAction?.kind === "activate";
  return (
    <main className="min-h-0 flex-1 space-y-6 overflow-y-auto bg-surface/30 p-4 pb-16 sm:p-8 sm:pb-20 md:p-10 md:pb-24">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/landlord/renters" className="inline-flex items-center gap-2 text-sm font-semibold text-body transition-colors hover:text-ink">
          <ArrowLeft aria-hidden="true" className="size-4" /><span>{t("backToRenters")}</span>
        </Link>
        <Link href={`/landlord/renters/add?renterId=${encodeURIComponent(renter.id)}`} className={cn(buttonVariants({ variant: "default" }), "h-9 gap-2 rounded-none bg-ink px-4 text-xs font-semibold text-white hover:bg-black")}>
          <FilePlus2 aria-hidden="true" className="size-3.5" /><span>{t("detail.startTenancy")}</span>
        </Link>
      </div>

      <RenterDetailHeader
        renter={renter}
        isCancelling={actions.isCancellingReg}
        isRemoving={actions.isRemovingRenter}
        onRequestCancelRegistration={() => actions.setRenterModal("cancelRegistration")}
        onRequestRemoveRenter={() => actions.setRenterModal("removeRenter")}
      />
      <RenterProfileInfoCard renter={renter} />
      <RenterObligationBanner obligationStatus={renter.obligationStatus} />
      <RenterLeasesSection
        leases={renter.leases}
        busyLeaseId={actions.isUpdatingLease ? actions.leaseAction?.lease.id ?? null : null}
        onActivatePendingLease={(lease) => actions.setLeaseAction({ lease, kind: "activate" })}
        onCancelPendingLease={(lease) => actions.setLeaseAction({ lease, kind: "cancel" })}
      />

      <CancelRenterRegistrationModal
        open={Boolean(actions.renterModal)}
        title={t(actions.isRemoveModal ? "removal.modalTitle" : "detail.cancelModalTitle")}
        description={t(actions.isRemoveModal ? "removal.modalDesc" : "detail.cancelModalDesc", { name: renter.name })}
        body={t(actions.isRemoveModal ? "removal.modalBody" : "detail.cancelModalBody")}
        keepLabel={t(actions.isRemoveModal ? "removal.modalKeep" : "detail.cancelModalKeep")}
        confirmLabel={actions.isRenterSubmitting ? t(actions.isRemoveModal ? "removal.removing" : "detail.cancellingRegistration") : t(actions.isRemoveModal ? "removal.modalConfirm" : "detail.cancelModalConfirm")}
        isSubmitting={actions.isRenterSubmitting}
        onClose={() => actions.setRenterModal(null)}
        onConfirm={() => void actions.confirmRenterAction()}
      />
      <CancelRenterRegistrationModal
        open={Boolean(actions.leaseAction)}
        tone={isActivate ? "primary" : "danger"}
        title={t(isActivate ? "detail.leases.activateLeaseModalTitle" : "detail.leases.cancelLeaseModalTitle")}
        description={actions.leaseAction ? t(isActivate ? "detail.leases.activateLeaseModalDesc" : "detail.leases.cancelLeaseModalDesc", { property: actions.leaseAction.lease.propertyTitle }) : ""}
        body={t(isActivate ? "detail.leases.activateLeaseModalBody" : "detail.leases.cancelLeaseModalBody")}
        keepLabel={t("detail.leases.cancelLeaseKeep")}
        confirmLabel={actions.isUpdatingLease ? t(isActivate ? "detail.leases.activatingLease" : "detail.leases.cancellingLease") : t(isActivate ? "detail.leases.activateLeaseConfirm" : "detail.leases.cancelLeaseConfirm")}
        isSubmitting={actions.isUpdatingLease}
        onClose={() => actions.setLeaseAction(null)}
        onConfirm={() => void actions.confirmLeaseAction()}
      />
    </main>
  );
}
