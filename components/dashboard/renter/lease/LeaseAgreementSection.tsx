"use client";

import { useState } from "react";
import { Download, Eye, FileText } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import toast from "react-hot-toast";
import type { LeaseAgreementDto } from "@/api/lease-agreements.api";
import { EmptyStateBox } from "@/components/shared/EmptyStateBox";
import { StatusBadge, type StatusTone } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import type { AppLocale } from "@/i18n/config";
import { formatDateLocalized, formatRwfLocalized } from "@/i18n/formatting";
import { buildAgreementTextSummary } from "@/utils/renter-core";
import { downloadTextFile } from "@/utils/renter-helpers";
import { LeaseAgreementViewerModal } from "./LeaseAgreementViewerModal";

const STATUS_TONE: Record<LeaseAgreementDto["status"], StatusTone> = {
  DRAFT: "neutral",
  SENT_FOR_REVIEW: "warning",
  CHANGES_REQUESTED: "danger",
  APPROVED: "success",
  CONFIRMED_BY_BOTH: "success",
};

interface Props {
  agreement?: LeaseAgreementDto | null;
  isLoading?: boolean;
  isError?: boolean;
  onRetry?: () => void;
}

export function LeaseAgreementSection({ agreement, isLoading = false, isError = false, onRetry }: Props) {
  const t = useTranslations("renter.lease.agreementSection");
  const tAgreements = useTranslations("renter.documents.agreements");
  const locale = useLocale() as AppLocale;
  const [viewerOpen, setViewerOpen] = useState(false);

  const handleDownload = () => {
    if (!agreement) return;
    const text = buildAgreementTextSummary(
      agreement,
      formatRwfLocalized(agreement.lease.monthlyRent, locale),
      formatRwfLocalized(agreement.lease.securityDeposit, locale),
    );
    downloadTextFile(`${agreement.referenceNumber}.txt`, text);
    toast.success(t("downloadSuccess"));
  };

  return (
    <section className="mt-5 border border-line bg-white p-5 shadow-2xs">
      <h3 className="mb-4 text-base font-bold text-ink">{t("title")}</h3>

      {isLoading ? (
        <p className="py-4 text-sm text-body">{t("loading")}</p>
      ) : isError ? (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          <span>{t("loadError")}</span>
          {onRetry && (
            <Button type="button" variant="outline" size="sm" onClick={onRetry} className="cursor-pointer rounded-none">
              {t("retry")}
            </Button>
          )}
        </div>
      ) : agreement ? (
        <div className="flex flex-wrap items-center justify-between gap-3 border border-line bg-surface/30 p-4">
          <div className="flex min-w-0 items-center gap-3">
            <div className="grid size-10 shrink-0 place-items-center border border-line bg-white text-brand-blue">
              <FileText aria-hidden="true" className="size-5" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h4 className="truncate text-sm font-bold text-ink">{agreement.lease.property.title}</h4>
                <StatusBadge label={tAgreements(`states.${agreement.status}`)} tone={STATUS_TONE[agreement.status]} />
              </div>
              <span className="text-sm text-faint">
                {agreement.referenceNumber} &middot; v{agreement.version} &middot; {formatDateLocalized(agreement.updatedAt, locale)}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button type="button" variant="outline" onClick={() => setViewerOpen(true)} className="h-9 cursor-pointer rounded-none text-[13px] font-semibold">
              <Eye aria-hidden="true" className="size-4" />
              {t("viewAgreement")}
            </Button>
            <Button type="button" variant="outline" onClick={handleDownload} className="h-9 cursor-pointer rounded-none text-[13px] font-semibold">
              <Download aria-hidden="true" className="size-4" />
              {t("download")}
            </Button>
          </div>
        </div>
      ) : (
        <EmptyStateBox icon={FileText} title={t("emptyTitle")} description={t("emptyDescription")} />
      )}

      {agreement && (
        <LeaseAgreementViewerModal open={viewerOpen} onClose={() => setViewerOpen(false)} agreement={agreement} />
      )}
    </section>
  );
}
