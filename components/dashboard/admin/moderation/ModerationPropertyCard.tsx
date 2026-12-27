import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { StatusBadge } from "@/components/shared/StatusBadge";
import type { AdminModerationReportDetailDto } from "@/lib/api/admin-moderation.api";
import type { AppLocale } from "@/i18n/config";
import { formatRwfLocalized } from "@/i18n/formatting";
import {
  MODERATION_STATUS_LABELS,
  deriveLandlordAccountStatus,
} from "@/utils/admin-moderation";
import { getAdminStatusTone } from "@/utils/admin-status-tone";

export function ModerationPropertyCard({
  property,
}: {
  property: AdminModerationReportDetailDto["property"];
}) {
  const t = useTranslations("admin.moderation.phase1");
  const locale = useLocale() as AppLocale;

  const listingLabel = MODERATION_STATUS_LABELS[property.moderationStatus];
  const accountStatus = deriveLandlordAccountStatus(property.landlord);
  const rows = [
    { label: t("propertyRef"), value: property.propety_number },
    { label: t("propertyType"), value: property.property_type },
    { label: t("propertyLocation"), value: `${property.district}, ${property.city}` },
    {
      label: t("propertyRent"),
      value: property.monthlyRent != null ? formatRwfLocalized(property.monthlyRent, locale) : "—",
    },
    { label: t("landlord"), value: property.landlord.name },
    {
      label: t("accountStatus"),
      value: <StatusBadge label={accountStatus} tone={getAdminStatusTone(accountStatus)} />,
    },
  ];

  return (
    <section className="border border-line bg-white shadow-2xs">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-6 py-4">
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-faint">{t("propertyInfoTitle")}</h3>
          <Link
            href={`/admin/properties/${encodeURIComponent(property.id)}`}
            className="mt-1 block text-base font-bold text-ink hover:text-brand-blue hover:underline"
          >
            {property.title}
          </Link>
        </div>
        <StatusBadge label={listingLabel} tone={getAdminStatusTone(listingLabel)} />
      </div>
      <dl className="grid grid-cols-1 gap-4 p-6 sm:grid-cols-2">
        {rows.map((row) => (
          <div key={row.label} className="text-sm tracking-wide">
            <dt className="text-xs text-faint">{row.label}</dt>
            <dd className="mt-1 font-semibold tabular-nums text-ink">{row.value}</dd>
          </div>
        ))}
      </dl>
      {property.moderationStatus === "REMOVED" ? (
        <p className="border-t border-line bg-surface/60 px-6 py-3 text-xs leading-relaxed text-body">
          {t("preservedNotice")}
        </p>
      ) : null}
    </section>
  );
}
