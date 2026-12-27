import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { StatusBadge } from "@/components/shared/StatusBadge";
import type { PropertyModerationReport } from "@/data/admin-moderation-fixtures";
import type { AppLocale } from "@/i18n/config";
import { formatRwfLocalized } from "@/i18n/formatting";
import { getAdminStatusTone } from "@/utils/admin-status-tone";

export function ModerationPropertyCard({ report }: { report: PropertyModerationReport }) {
  const t = useTranslations("admin.moderation.phase1");
  const locale = useLocale() as AppLocale;

  const rows = [
    { label: t("propertyRef"), value: report.propertyId },
    { label: t("propertyType"), value: report.propertyType },
    { label: t("propertyLocation"), value: report.propertyLocation },
    { label: t("propertyRent"), value: formatRwfLocalized(report.propertyRentRwf, locale) },
    { label: t("landlord"), value: report.landlordName },
    { label: t("accountStatus"), value: <StatusBadge label={report.landlordAccountStatus} tone={getAdminStatusTone(report.landlordAccountStatus)} /> },
  ];

  return (
    <section className="border border-line bg-white shadow-2xs">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-6 py-4">
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-faint">{t("propertyInfoTitle")}</h3>
          <Link href={`/admin/properties/${encodeURIComponent(report.propertyId)}`} className="mt-1 block text-base font-bold text-ink hover:text-brand-blue hover:underline">
            {report.propertyTitle}
          </Link>
        </div>
        <StatusBadge label={report.listingStatus} tone={getAdminStatusTone(report.listingStatus)} />
      </div>
      <dl className="grid grid-cols-1 gap-4 p-6 sm:grid-cols-2">
        {rows.map((row) => (
          <div key={row.label} className="text-sm tracking-wide">
            <dt className="text-xs text-faint">{row.label}</dt>
            <dd className="mt-1 font-semibold tabular-nums text-ink">{row.value}</dd>
          </div>
        ))}
      </dl>
      {report.listingStatus === "Removed" ? (
        <p className="border-t border-line bg-surface/60 px-6 py-3 text-xs leading-relaxed text-body">
          {t("preservedNotice")}
        </p>
      ) : null}
    </section>
  );
}
