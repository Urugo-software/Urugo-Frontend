"use client";

import { Download, Printer } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import toast from "react-hot-toast";
import type { LeaseAgreementDto } from "@/api/lease-agreements.api";
import { ModalDialog } from "@/components/shared/ModalDialog";
import { StatusBadge, type StatusTone } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { useRenterLeaseAgreement } from "@/hooks/query/lease-agreements.hooks";
import type { AppLocale } from "@/i18n/config";
import { formatRwfLocalized } from "@/i18n/formatting";
import { buildAgreementTextSummary } from "@/utils/renter-core";
import { downloadTextFile } from "@/utils/renter-helpers";
import { LeaseAgreementReviewActions } from "./LeaseAgreementReviewActions";

const STATUS_TONE: Record<LeaseAgreementDto["status"], StatusTone> = {
  DRAFT: "neutral",
  SENT_FOR_REVIEW: "warning",
  CHANGES_REQUESTED: "danger",
  APPROVED: "success",
  CONFIRMED_BY_BOTH: "success",
};

interface Props {
  open: boolean;
  onClose: () => void;
  agreement: LeaseAgreementDto;
}

export function LeaseAgreementViewerModal({ open, onClose, agreement }: Props) {
  const t = useTranslations("renter.lease.viewerModal");
  const tAgreements = useTranslations("renter.documents.agreements");
  const locale = useLocale() as AppLocale;
  const detailQ = useRenterLeaseAgreement(agreement.id, open);
  const current = detailQ.data ?? agreement;

  const monthlyRentFormatted = formatRwfLocalized(current.lease.monthlyRent, locale);
  const depositFormatted = formatRwfLocalized(current.lease.securityDeposit, locale);

  const handleDownload = () => {
    const content = buildAgreementTextSummary(
      current,
      monthlyRentFormatted,
      depositFormatted,
    );
    downloadTextFile(`${current.referenceNumber}.txt`, content);
    toast.success(t("downloadSuccess"));
  };

  const unitLabel = current.lease.unit?.displayName;
  const description = unitLabel
    ? t("description", { property: current.lease.property.title, unit: unitLabel })
    : current.lease.property.title;

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title={t("title", { reference: current.referenceNumber })}
      description={description}
      maxWidthClassName="max-w-3xl"
      footer={
        <>
          <Button
            type="button"
            variant="outline"
            onClick={() => window.print()}
            className="cursor-pointer rounded-none"
          >
            <Printer aria-hidden="true" className="size-4" />
            {t("print")}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={handleDownload}
            className="cursor-pointer rounded-none"
          >
            <Download aria-hidden="true" className="size-4" />
            {t("downloadCopy")}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border border-line bg-surface/50 p-3.5 text-sm">
          <div>
            <span className="text-faint">{t("monthlyRentLabel")}</span>{" "}
            <strong className="font-ibm text-ink">{monthlyRentFormatted}</strong>{" "}
            &middot; <span className="text-faint">{t("depositLabel")}</span>{" "}
            <strong className="font-ibm text-ink">{depositFormatted}</strong>
          </div>
          <StatusBadge
            label={tAgreements(`states.${current.status}`)}
            tone={STATUS_TONE[current.status]}
          />
        </div>

        <div className="space-y-4 font-contract text-sm leading-relaxed text-ink">
          {current.articles.map((article) => (
            <div key={article.id} className="border-b border-line pb-3 last:border-b-0">
              <h4 className="font-sans text-[13px] font-bold uppercase tracking-wider text-ink">
                {t("articleHeading", { number: article.number, title: article.title })}
              </h4>
              <p className="mt-1.5 whitespace-pre-line text-body">{article.content}</p>
            </div>
          ))}
        </div>

        <LeaseAgreementReviewActions agreement={current} onReviewed={onClose} />
      </div>
    </ModalDialog>
  );
}
