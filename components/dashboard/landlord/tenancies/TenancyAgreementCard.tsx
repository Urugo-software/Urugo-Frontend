import Link from "next/link";
import { ArrowUpRight, FileText, Pencil, ShieldCheck } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { LandlordLeaseAgreementSummaryDto } from "@/api/landlord-leases.api";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { buttonVariants } from "@/components/ui/button";
import type { AppLocale } from "@/i18n/config";
import { formatDateLocalized } from "@/i18n/formatting";
import { cn } from "@/lib/utils";
import { getAgreementStatusTone } from "@/utils/landlord-tenancies";

interface TenancyAgreementCardProps {
  agreement: LandlordLeaseAgreementSummaryDto | null;
  renterName: string;
}

export function TenancyAgreementCard({ agreement, renterName }: TenancyAgreementCardProps) {
  const t = useTranslations("landlord.tenancies.agreement");
  const locale = useLocale() as AppLocale;

  if (!agreement) {
    return (
      <section className="flex flex-wrap items-center justify-between gap-4 border border-line bg-white p-5 shadow-2xs sm:p-6">
        <div className="space-y-1">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-faint">{t("heading")}</h2>
          <p className="text-sm text-body">{t("noneAttached")}</p>
        </div>
        <Link
          href="/landlord/agreements"
          className={cn(buttonVariants({ variant: "outline", size: "sm" }), "h-9 rounded-none text-xs font-semibold")}
        >
          <FileText aria-hidden="true" className="size-3.5" />
          <span>{t("goToAgreements")}</span>
        </Link>
      </section>
    );
  }

  const tone = getAgreementStatusTone(agreement.status);
  const canEdit = agreement.status !== "APPROVED" && agreement.status !== "CONFIRMED_BY_BOTH";

  return (
    <section className="space-y-4 border border-line bg-white p-5 shadow-2xs sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-faint">{t("heading")}</h2>
          <p className="mt-1 text-sm text-body">{t("subtitle", { renter: renterName })}</p>
        </div>
        <StatusBadge label={t(`statuses.${agreement.status}`)} tone={tone} />
      </div>

      <div className="grid grid-cols-2 gap-4 border-t border-line pt-4 sm:grid-cols-4">
        <div>
          <span className="text-xs text-faint">{t("referenceLabel")}</span>
          <p className="mt-1 font-ibm text-sm font-bold text-ink">{agreement.referenceNumber}</p>
        </div>
        <div>
          <span className="text-xs text-faint">{t("versionAndLang")}</span>
          <p className="mt-1 text-sm font-bold text-ink">
            {t("versionValue", { version: agreement.version, language: agreement.language.toUpperCase() })}
          </p>
        </div>
        <div>
          <span className="text-xs text-faint">{t("landlordSideLabel")}</span>
          <p className="mt-1 text-sm font-semibold text-ink">
            {agreement.sentForReviewAt
              ? t("sentOn", { date: formatDateLocalized(agreement.sentForReviewAt, locale) })
              : t("draftPrepared")}
          </p>
        </div>
        <div>
          <span className="text-xs text-faint">{t("renterSideLabel")}</span>
          <p className="mt-1 text-sm font-semibold text-ink">
            {(agreement.status === "APPROVED" || agreement.status === "CONFIRMED_BY_BOTH") && agreement.renterReviewedAt
              ? t("approvedOn", { date: formatDateLocalized(agreement.renterReviewedAt, locale) })
              : agreement.status === "CHANGES_REQUESTED"
                ? t("changesRequestedState")
                : t("awaitingRenterReview")}
          </p>
        </div>
      </div>

      {agreement.renterReviewNote && (
        <div className="border border-amber-200 bg-amber-50/70 p-3 text-xs text-amber-900">
          <span className="font-semibold">{t("renterNoteLabel")}: </span>
          <span>{agreement.renterReviewNote}</span>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
        <span className="inline-flex items-center gap-1.5 text-xs text-faint">
          <ShieldCheck aria-hidden="true" className="size-3.5 text-brand" />
          {t("updatedOn", { date: formatDateLocalized(agreement.updatedAt, locale) })}
        </span>
        <div className="flex flex-wrap items-center gap-2">
          {canEdit && (
            <Link
              href={`/landlord/agreements/${encodeURIComponent(agreement.id)}/edit`}
              className={cn(buttonVariants({ variant: "outline", size: "sm" }), "h-9 rounded-none text-xs font-semibold")}
            >
              <Pencil aria-hidden="true" className="size-3.5" />
              <span>{t("editAgreement")}</span>
            </Link>
          )}
          <Link
            href={`/landlord/agreements/${encodeURIComponent(agreement.id)}`}
            className={cn(buttonVariants({ variant: "default", size: "sm" }), "h-9 rounded-none text-xs font-semibold")}
          >
            <span>{t("openAgreement")}</span>
            <ArrowUpRight aria-hidden="true" className="size-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
