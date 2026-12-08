import { CalendarPlus } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { LandlordLeaseDto } from "@/api/landlord-leases.api";
import { Button } from "@/components/ui/button";
import type { AppLocale } from "@/i18n/config";
import { formatDateLocalized, formatRwfLocalized } from "@/i18n/formatting";

interface TenancyTermsCardProps {
  lease: LandlordLeaseDto;
  canExtend?: boolean;
  onOpenExtend?: () => void;
}

export function TenancyTermsCard({ lease, canExtend = false, onOpenExtend }: TenancyTermsCardProps) {
  const t = useTranslations("landlord.tenancies.detail");
  const tFreq = useTranslations("landlord.tenancies.paymentFrequency");
  const locale = useLocale() as AppLocale;

  const utilities = [
    lease.includesWater ? t("utilityWater") : null,
    lease.includesElectricity ? t("utilityElectricity") : null,
  ].filter(Boolean);

  return (
    <section className="space-y-4 border border-line bg-white p-5 shadow-2xs sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-faint">
          {t("termsHeading")}
        </h2>
        {canExtend && onOpenExtend && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onOpenExtend}
            className="h-8 cursor-pointer gap-1.5 rounded-none text-xs font-semibold"
          >
            <CalendarPlus aria-hidden="true" className="size-3.5 text-brand" />
            <span>{lease.status === "EXPIRED" ? t("extendExpiredBtn") : t("extendLeaseBtn")}</span>
          </Button>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div>
          <span className="text-xs text-faint">{t("startDate")}</span>
          <p className="mt-1 text-sm font-bold text-ink">
            {formatDateLocalized(lease.startDate, locale)}
          </p>
        </div>
        <div>
          <span className="text-xs text-faint">{t("leaseEndDate")}</span>
          <p className="mt-1 text-sm font-bold text-ink">
            {lease.endDate ? formatDateLocalized(lease.endDate, locale) : t("openEnded")}
          </p>
        </div>
        <div>
          <span className="text-xs text-faint">{t("monthlyRent")}</span>
          <p className="mt-1 font-ibm text-sm font-bold text-ink">
            {formatRwfLocalized(lease.monthlyRent, locale)}
          </p>
        </div>
        <div>
          <span className="text-xs text-faint">{t("securityDeposit")}</span>
          <p className="mt-1 font-ibm text-sm font-bold text-ink">
            {lease.securityDeposit > 0 ? formatRwfLocalized(lease.securityDeposit, locale) : "—"}
          </p>
        </div>

        <div>
          <span className="text-xs text-faint">{t("initialPayment")}</span>
          <p className="mt-1 font-ibm text-sm font-bold text-ink">
            {formatRwfLocalized(lease.initialPayment, locale)}
          </p>
        </div>
        <div>
          <span className="text-xs text-faint">{t("paymentFrequency")}</span>
          <p className="mt-1 text-sm font-bold text-ink">{tFreq(lease.paymentFrequency)}</p>
        </div>
        <div>
          <span className="text-xs text-faint">{t("paymentDueDay")}</span>
          <p className="mt-1 text-sm font-bold text-ink">
            {lease.paymentDueDay ? t("dueDayValue", { day: lease.paymentDueDay }) : "—"}
          </p>
        </div>
        <div>
          <span className="text-xs text-faint">{t("utilitiesLabel")}</span>
          <p className="mt-1 text-sm font-bold text-ink">
            {utilities.length > 0 ? utilities.join(", ") : t("utilitiesNotIncluded")}
          </p>
        </div>
      </div>

      {lease.notes && (
        <div className="border-t border-line pt-4">
          <span className="text-xs text-faint">{t("notesLabel")}</span>
          <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-body">{lease.notes}</p>
        </div>
      )}
    </section>
  );
}
