import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { StatusBadge } from "@/components/shared/StatusBadge";
import type { AppLocale } from "@/i18n/config";
import { formatRwfLocalized } from "@/i18n/formatting";
import { getAdminStatusTone } from "@/utils/admin-status-tone";
import { AdminSafePropertyImage } from "./AdminSafePropertyImage";

export function AdminPropertyOverviewCards({ property: p }: { property: Record<string, unknown> }) {
  const t = useTranslations("admin.propertyProfile");
  const locale = useLocale() as AppLocale;
  const landlord = p.landlord as { id?: string; name?: string; email?: string; phoneNumber?: string; isActive?: boolean; banned?: boolean; emailVerified?: boolean } | undefined;
  const amenities = Array.isArray(p.amenities) ? (p.amenities as string[]) : [];
  const photos = Array.isArray(p.property_photos) ? (p.property_photos as string[]) : [];
  const location = [p.address, p.sector, p.district, p.province, p.city].filter(Boolean).join(", ");

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <section className="border border-line bg-white shadow-2xs">
          <div className="border-b border-line px-5 py-3.5"><h3 className="text-xs font-semibold uppercase tracking-wider text-faint">{t("propertyInfoTitle")}</h3></div>
          <div className="space-y-2.5 p-5 text-sm">
            <div className="flex justify-between gap-3"><span className="text-body">{t("typeAndMode")}</span><span className="font-semibold text-ink">{String(p.property_type ?? "—")} · {String(p.mode ?? "—")}</span></div>
            <div className="flex justify-between gap-3"><span className="text-body">{t("listingStatus")}</span><span className="font-semibold text-ink">{p.isActive ? String(p.status ?? "—") : "INACTIVE"}</span></div>
            <div className="flex justify-between gap-3"><span className="text-body">{t("location")}</span><span className="text-right text-ink">{location || "—"}</span></div>
            <div className="flex justify-between gap-3"><span className="text-body">{t("specs")}</span><span className="text-ink">{t("specsValue", { beds: String(p.bedrooms ?? "—"), baths: String(p.bathrooms ?? "—") })}</span></div>
            <div className="flex justify-between gap-3"><span className="text-body">{t("monthlyRent")}</span><span className="font-semibold tabular-nums text-ink">{p.monthlyRent ? formatRwfLocalized(Number(p.monthlyRent), locale) : "—"}</span></div>
            <div className="flex justify-between gap-3"><span className="text-body">{t("securityDeposit")}</span><span className="tabular-nums text-ink">{p.securityDeposit ? formatRwfLocalized(Number(p.securityDeposit), locale) : "—"}</span></div>
            <div className="flex justify-between gap-3"><span className="text-body">{t("utilities")}</span><span className="text-xs text-ink">{t("utilitiesValue", { water: p.includesWater ? t("yes") : t("no"), elec: p.includesElectricity ? t("yes") : t("no") })}</span></div>
            <div className="flex justify-between gap-3"><span className="text-body">{t("updated")}</span><span className="tabular-nums text-xs text-body">{p.updatedAt ? new Date(String(p.updatedAt)).toLocaleString() : "—"}</span></div>
          </div>
        </section>

        <section className="border border-line bg-white shadow-2xs">
          <div className="border-b border-line px-5 py-3.5"><h3 className="text-xs font-semibold uppercase tracking-wider text-faint">{t("landlordTitle")}</h3></div>
          <div className="space-y-2.5 p-5 text-sm">
            {landlord?.id ? (
              <>
                <div className="flex justify-between gap-3"><span className="text-body">{t("name")}</span><Link href={`/admin/users/${encodeURIComponent(landlord.id)}`} className="font-semibold text-brand-blue hover:underline">{landlord.name ?? "—"}</Link></div>
                <div className="flex justify-between gap-3"><span className="text-body">{t("email")}</span><span className="text-ink">{landlord.email ?? "—"}</span></div>
                <div className="flex justify-between gap-3"><span className="text-body">{t("phone")}</span><span className="text-ink">{landlord.phoneNumber ?? "—"}</span></div>
                <div className="flex justify-between gap-3"><span className="text-body">{t("accountStatus")}</span><StatusBadge label={landlord.banned ? "Suspended" : landlord.isActive ? "Active" : "Disabled"} tone={getAdminStatusTone(landlord.banned ? "Suspended" : landlord.isActive ? "Active" : "Disabled")} /></div>
              </>
            ) : <p className="text-xs text-body">{t("unavailable")}</p>}
            {amenities.length > 0 ? (
              <div className="pt-2"><p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-faint">{t("amenities")}</p><div className="flex flex-wrap gap-1.5">{amenities.map((a) => <span key={a} className="border border-line bg-surface/50 px-2 py-0.5 text-xs text-ink">{a}</span>)}</div></div>
            ) : null}
          </div>
        </section>
      </div>

      {p.description ? (
        <section className="border border-line bg-white p-5 shadow-2xs">
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-faint">{t("descriptionTitle")}</h3>
          <p className="whitespace-pre-line text-sm leading-relaxed text-body">{String(p.description)}</p>
        </section>
      ) : null}

      <section className="border border-line bg-white p-5 shadow-2xs">
        <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-faint">{t("mediaTitle", { count: photos.length })}</h3>
        {photos.length === 0 ? <p className="text-xs text-body">{t("noPhotos")}</p> : (
          <div className="space-y-3">
            <AdminSafePropertyImage src={photos[0]} alt={`${String(p.title ?? "Property")} cover`} className="aspect-[16/7] max-h-72 w-full" />
            {photos.length > 1 ? (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {photos.slice(1, 9).map((url, idx) => (
                  <AdminSafePropertyImage key={`${url}-${idx}`} src={url} alt={`${String(p.title ?? "Property")} ${idx + 2}`} className="aspect-video w-full" />
                ))}
              </div>
            ) : null}
          </div>
        )}
      </section>
    </div>
  );
}
