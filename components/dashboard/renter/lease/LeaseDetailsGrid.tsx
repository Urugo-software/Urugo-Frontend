import { Mail, MapPin, Phone } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { LeaseAgreementDto } from "@/api/lease-agreements.api";
import type { RenterLeaseDetailDto } from "@/api/renter.api";
import { UserAvatar } from "@/components/shared/UserAvatar";
import type { AppLocale } from "@/i18n/config";
import { formatDateLocalized, formatRwfLocalized } from "@/i18n/formatting";
import { getOrdinalSuffix } from "@/utils/rent-schedule-utils";
import { formatLeasePropertyAddress } from "@/utils/renter-core";

interface Props {
  lease: RenterLeaseDetailDto;
  agreement?: LeaseAgreementDto | null;
}

export function LeaseDetailsGrid({ lease, agreement }: Props) {
  const t = useTranslations("renter.lease");
  const locale = useLocale() as AppLocale;
  const address = formatLeasePropertyAddress(lease.property);
  const dueDayDisplay =
    lease.paymentDueDay !== null
      ? locale === "en"
        ? `${lease.paymentDueDay}${getOrdinalSuffix(lease.paymentDueDay)}`
        : String(lease.paymentDueDay)
      : null;

  const utilities = [
    lease.includesWater ? t("utilityWater") : null,
    lease.includesElectricity ? t("utilityElectricity") : null,
  ].filter(Boolean);

  const termRows = [
    { key: "startDate", label: t("startDate"), value: formatDateLocalized(lease.startDate, locale) },
    { key: "endDate", label: t("endDate"), value: lease.endDate ? formatDateLocalized(lease.endDate, locale) : t("openEndedTenancy") },
    { key: "monthlyRent", label: t("monthlyRent"), value: formatRwfLocalized(lease.monthlyRent, locale) },
    ...(dueDayDisplay ? [{ key: "paymentDue", label: t("paymentDue"), value: t("paymentDueValue", { day: dueDayDisplay }) }] : []),
    ...(lease.securityDeposit > 0 ? [{ key: "securityDeposit", label: t("securityDeposit"), value: formatRwfLocalized(lease.securityDeposit, locale) }] : []),
    ...(lease.graceDays > 0 ? [{ key: "graceDays", label: t("gracePeriod"), value: t("noticeDays", { days: lease.graceDays }) }] : []),
    { key: "utilities", label: t("utilitiesLabel"), value: utilities.length > 0 ? utilities.join(", ") : t("utilitiesNotIncluded") },
  ];

  const landlord = agreement?.landlord ?? null;

  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
      <div className="border border-line bg-white p-5 shadow-2xs">
        <h3 className="mb-4 text-base font-bold text-ink">{t("termsTitle")}</h3>
        <div className="space-y-3 text-sm">
          {termRows.map((row, idx) => (
            <div key={row.key} className={`flex items-center justify-between gap-4${idx < termRows.length - 1 ? " border-b border-line pb-2.5" : ""}`}>
              <span className="text-body">{row.label}</span>
              <span className="text-right font-semibold text-ink">{row.value}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="border border-line bg-white p-5 shadow-2xs">
        <h3 className="mb-4 text-base font-bold text-ink">{t("propertyAndLandlord")}</h3>
        <div className="mb-4 space-y-1.5">
          <div className="text-sm font-bold text-ink">{lease.property.title}</div>
          <div className="flex items-start gap-2 text-sm text-body">
            <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-faint" />
            <span>{address || lease.property.address}</span>
          </div>
          {lease.property.property_type ? <p className="text-sm text-faint">{lease.property.property_type}</p> : null}
        </div>

        <div className="border-t border-line pt-4">
          {landlord ? (
            <div className="flex items-start gap-4">
              <UserAvatar name={landlord.name} className="size-12 text-sm" />
              <div className="min-w-0 space-y-2">
                <div className="text-sm font-bold text-ink">{landlord.name}</div>
                {landlord.phoneNumber ? (
                  <a href={`tel:${landlord.phoneNumber.replace(/\s+/g, "")}`} className="flex items-center gap-1.5 text-sm text-body hover:text-ink hover:underline">
                    <Phone aria-hidden="true" className="size-3.5 text-faint" />
                    <span>{landlord.phoneNumber}</span>
                  </a>
                ) : null}
                <a href={`mailto:${landlord.email}`} className="flex items-center gap-1.5 text-sm text-body hover:text-ink hover:underline">
                  <Mail aria-hidden="true" className="size-3.5 text-faint" />
                  <span className="truncate">{landlord.email}</span>
                </a>
              </div>
            </div>
          ) : (
            <p className="text-sm leading-relaxed text-body">{t("landlordContactPending")}</p>
          )}
        </div>
      </div>
    </div>
  );
}
