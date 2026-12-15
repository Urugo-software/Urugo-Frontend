"use client";

import Link from "next/link";
import { ArrowLeft, ScrollText, User } from "lucide-react";
import { useTranslations } from "next-intl";
import { RecordOfflinePaymentModal } from "@/components/dashboard/landlord/payments/RecordOfflinePaymentModal";
import { RejectPaymentModal } from "@/components/dashboard/landlord/payments/RejectPaymentModal";
import { EmptyStateBox } from "@/components/shared/EmptyStateBox";
import SectionLoading from "@/components/shared/SectionLoading";
import { Button, buttonVariants } from "@/components/ui/button";
import { useLandlordTenancyDetail } from "@/hooks/useLandlordTenancyDetail";
import { cn } from "@/lib/utils";
import { TenancyAgreementCard } from "./TenancyAgreementCard";
import { TenancyExtendModal } from "./TenancyExtendModal";
import { TenancyHeader } from "./TenancyHeader";
import { TenancyLifecycleActions } from "./TenancyLifecycleActions";
import { TenancyObligationsSection } from "./TenancyObligationsSection";
import { TenancyPaymentsSection } from "./TenancyPaymentsSection";
import { TenancyStatusConfirmModal } from "./TenancyStatusConfirmModal";
import { TenancyTermsCard } from "./TenancyTermsCard";

export function TenancyDetailView({ leaseId, fromPropertyId }: { leaseId: string; fromPropertyId?: string }) {
  const t = useTranslations("landlord.tenancies.detail");
  const state = useLandlordTenancyDetail(leaseId, fromPropertyId);

  if (state.isLoading) return <SectionLoading />;
  if (state.isError || !state.lease) {
    return (
      <EmptyStateBox
        icon={ScrollText}
        title={t("notFoundTitle")}
        description={t("notFoundDesc")}
        action={
          <div className="flex flex-wrap items-center justify-center gap-2">
            <Button type="button" variant="outline" className="rounded-none" onClick={state.refetch}>{t("retry")}</Button>
            <Link href="/landlord/tenancies" className={cn(buttonVariants({ variant: "default" }), "rounded-none")}>{t("backToTenancies")}</Link>
          </div>
        }
      />
    );
  }

  const { lease, originProperty } = state;
  const backHref = fromPropertyId ? `/landlord/tenancies?property=${encodeURIComponent(fromPropertyId)}` : "/landlord/tenancies";
  const backLabel = originProperty ? t("backToProperty", { name: originProperty.name }) : t("backToTenancies");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href={backHref} className="inline-flex items-center gap-2 text-sm font-semibold text-body hover:text-ink">
          <ArrowLeft aria-hidden="true" className="size-4" /><span>{backLabel}</span>
        </Link>
        <Link href={`/landlord/renters/${encodeURIComponent(lease.renterId)}`} className={cn(buttonVariants({ variant: "outline" }), "h-9 rounded-none text-xs font-semibold")}>
          <User aria-hidden="true" className="size-3.5" /><span>{t("renterProfile")}</span>
        </Link>
      </div>

      <TenancyHeader lease={lease} />
      <TenancyTermsCard lease={lease} canExtend={state.canExtend} onOpenExtend={state.openExtend} />
      <TenancyAgreementCard agreement={lease.agreement} renterName={lease.renter.name} />
      <TenancyLifecycleActions
        currentStatus={lease.status}
        transitions={state.availableTransitions}
        isUpdating={state.isUpdatingStatus}
        canExtend={state.canExtend}
        onSelectTransition={state.openTransition}
        onOpenExtend={state.openExtend}
      />
      <TenancyObligationsSection
        data={state.obligationsData}
        isLoading={state.isLoadingObligations}
        isError={state.isErrorObligations}
        onRetry={state.refetchObligations}
        onRecordOffline={state.openOfflineModal}
      />
      <TenancyPaymentsSection
        leaseId={lease.id}
        leaseStatus={lease.status}
        payments={state.payments}
        totalPaymentsCount={state.totalPaymentsCount}
        authoritativeRemainingBalance={state.authoritativeRemainingBalance}
        isLoading={state.isLoadingPayments}
        isMutatingPayment={state.isMutatingPayment}
        onConfirmPayment={state.handleConfirmPayment}
        onRequestRejectPayment={state.openRejectPayment}
      />
      <TenancyStatusConfirmModal
        targetStatus={state.pendingStatus} renterName={lease.renter.name} notes={state.transitionNotes}
        isSubmitting={state.isUpdatingStatus} onNotesChange={state.setTransitionNotes} onClose={state.closeTransition} onConfirm={() => void state.confirmTransition()}
      />
      <TenancyExtendModal
        open={state.isExtendOpen} currentStatus={lease.status} currentEndDate={lease.endDate} renterName={lease.renter.name}
        endDate={state.extendEndDate} minEndDate={state.minExtendDate} graceDays={state.extendGraceDays} notes={state.extendNotes}
        isSubmitting={state.isExtending} onEndDateChange={state.setExtendEndDate} onGraceDaysChange={state.setExtendGraceDays}
        onNotesChange={state.setExtendNotes} onApplyPreset={state.applyExtendPreset} onClose={state.closeExtend} onConfirm={() => void state.confirmExtend()}
      />
      <RejectPaymentModal
        payment={state.rejectTarget} isSubmitting={state.isRejectingPayment} errorMessage={state.rejectError}
        onClose={state.closeRejectPayment} onConfirm={state.handleRejectPayment}
      />
      <RecordOfflinePaymentModal
        open={state.isOfflineOpen}
        onClose={state.closeOfflineModal}
        fixedLease={{ id: lease.id, label: `${lease.renter.name} — ${lease.property.title}` }}
      />
    </div>
  );
}
