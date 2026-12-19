import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { RenterLeaseDetailDto } from "@/lib/api/renter.api";
import type { AppLocale } from "@/i18n/config";
import { formatDateLocalized, formatRwfLocalized } from "@/i18n/formatting";
import CardHeader from "./CardHeader";

interface RenterPropertySummaryCardsProps {
  lease: RenterLeaseDetailDto;
  landlordName: string;
}

export function RenterPropertySummaryCards({
  lease,
  landlordName,
}: RenterPropertySummaryCardsProps) {
  const t = useTranslations("renter.property");
  const locale = useLocale() as AppLocale;

  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
      <section className="flex flex-col justify-between border border-line bg-white p-5 shadow-2xs">
        <div>
          <CardHeader title={t("leaseCard.title")} />
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between gap-3 border-b border-line pb-2.5">
              <dt className="text-body">{t("leaseCard.monthlyRent")}</dt>
              <dd className="font-ibm font-bold text-ink">
                {formatRwfLocalized(lease.monthlyRent, locale)}
              </dd>
            </div>
            <div className="flex justify-between gap-3 border-b border-line pb-2.5">
              <dt className="text-body">{t("leaseCard.moveInDate")}</dt>
              <dd className="font-semibold text-ink">
                {formatDateLocalized(lease.startDate, locale)}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-body">{t("leaseCard.leaseTerm")}</dt>
              <dd className="font-semibold text-ink">
                {lease.endDate
                  ? formatDateLocalized(lease.endDate, locale)
                  : t("leaseCard.openEnded")}
              </dd>
            </div>
          </dl>
        </div>
        <Link
          href="/renter/lease"
          className="mt-5 flex items-center justify-between border-t border-line pt-3 text-xs font-semibold text-brand-blue hover:underline"
        >
          <span>{t("leaseCard.viewFullLease")}</span>
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </section>
      <section className="border border-line bg-white p-5 shadow-2xs">
        <CardHeader title={t("landlordCard.title")} />
        <p className="text-base font-bold text-ink">
          {landlordName || t("landlordContactPending")}
        </p>
      </section>
    </div>
  );
}
