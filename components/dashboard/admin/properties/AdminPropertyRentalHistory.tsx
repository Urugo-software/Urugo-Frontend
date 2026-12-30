import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { StatusBadge } from "@/components/shared/StatusBadge";
import type { AppLocale } from "@/i18n/config";
import { formatRwfLocalized } from "@/i18n/formatting";
import { getAdminStatusTone } from "@/utils/admin-status-tone";

interface UnitRow { id: string; displayName: string | null; unitType: string | null; monthlyRent: number | null; isActive: boolean }
interface LeaseRow { id: string; unitId?: string | null; status: string; startDate: string; endDate: string | null; monthlyRent: number; paymentFrequency?: string; renter: { id: string; name: string } }

const CURRENT_STATUSES = new Set(["ACTIVE", "GRACE_PERIOD"]);

export function AdminPropertyRentalHistory({ property: p }: { property: Record<string, unknown> }) {
  const t = useTranslations("admin.propertyProfile");
  const locale = useLocale() as AppLocale;
  const units = (p.units as UnitRow[]) ?? [];
  const leases = (p.leases as LeaseRow[]) ?? [];

  const currentLeases = leases.filter((l) => CURRENT_STATUSES.has(l.status));
  const upcomingLeases = leases.filter((l) => l.status === "PENDING");
  const previousLeases = leases.filter((l) => !CURRENT_STATUSES.has(l.status) && l.status !== "PENDING");

  const occupiedUnitIds = new Set(currentLeases.map((l) => l.unitId).filter(Boolean));
  const currentRenterIds = new Set(currentLeases.map((l) => l.renter.id));
  const previousRenterIds = new Set(previousLeases.map((l) => l.renter.id).filter((id) => !currentRenterIds.has(id)));
  const vacantUnits = units.length > 0 ? Math.max(0, units.length - occupiedUnitIds.size) : currentLeases.length > 0 ? 0 : 1;

  return (
    <section className="border border-line bg-white shadow-2xs">
      <div className="border-b border-line px-5 py-3.5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-faint">{t("rentalHistoryTitle")}</h3>
      </div>

      <div className="grid grid-cols-2 gap-3 border-b border-line bg-surface/30 p-4 sm:grid-cols-3 lg:grid-cols-6">
        <div className="text-xs"><p className="text-body">{t("totalUnits")}</p><p className="text-lg font-bold tabular-nums text-ink">{units.length}</p></div>
        <div className="text-xs"><p className="text-body">{t("occupiedUnits")}</p><p className="text-lg font-bold tabular-nums text-emerald-700">{occupiedUnitIds.size || (units.length === 0 && currentLeases.length > 0 ? 1 : 0)}</p></div>
        <div className="text-xs"><p className="text-body">{t("vacantUnits")}</p><p className="text-lg font-bold tabular-nums text-amber-700">{vacantUnits}</p></div>
        <div className="text-xs"><p className="text-body">{t("upcomingTenancies")}</p><p className="text-lg font-bold tabular-nums text-ink">{upcomingLeases.length}</p></div>
        <div className="text-xs"><p className="text-body">{t("currentRenters")}</p><p className="text-lg font-bold tabular-nums text-ink">{currentRenterIds.size}</p></div>
        <div className="text-xs"><p className="text-body">{t("previousRenters")}</p><p className="text-lg font-bold tabular-nums text-body">{previousRenterIds.size}</p></div>
      </div>

      <div className="divide-y divide-line">
        {units.length === 0 ? (
          leases.length === 0 ? <p className="p-5 text-xs text-body">{t("noLeases")}</p> : leases.map((l) => (
            <div key={l.id} className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 text-xs">
              <div>
                <Link href={`/admin/users/${encodeURIComponent(l.renter.id)}`} className="font-semibold text-brand-blue hover:underline">{l.renter.name}</Link>
                <span className="text-body"> · </span>
                <Link href={`/admin/leases/${encodeURIComponent(l.id)}`} className="font-mono text-ink hover:underline">{l.id.slice(0, 10)}</Link>
                <p className="text-body">{new Date(l.startDate).toLocaleDateString()} – {l.endDate ? new Date(l.endDate).toLocaleDateString() : t("openEnded")} · {formatRwfLocalized(l.monthlyRent, locale)}</p>
              </div>
              <StatusBadge label={l.status} tone={getAdminStatusTone(l.status)} />
            </div>
          ))
        ) : units.map((unit) => {
          const unitCurrent = currentLeases.find((l) => l.unitId === unit.id);
          const unitPast = previousLeases.filter((l) => l.unitId === unit.id);
          return (
            <div key={unit.id} className="space-y-1.5 px-5 py-3.5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-semibold text-ink">{unit.displayName ?? unit.id.slice(0, 8)} {unit.unitType ? `· ${unit.unitType}` : ""}</p>
                <StatusBadge label={unitCurrent ? unitCurrent.status : t("vacantLabel")} tone={unitCurrent ? getAdminStatusTone(unitCurrent.status) : "warning"} />
              </div>
              {unitCurrent ? (
                <p className="text-body">
                  {t("currentLabel")}: <Link href={`/admin/users/${encodeURIComponent(unitCurrent.renter.id)}`} className="font-semibold text-brand-blue hover:underline">{unitCurrent.renter.name}</Link>
                  {" · "}<Link href={`/admin/leases/${encodeURIComponent(unitCurrent.id)}`} className="font-mono text-ink hover:underline">{unitCurrent.id.slice(0, 10)}</Link>
                  {" · "}{new Date(unitCurrent.startDate).toLocaleDateString()} – {unitCurrent.endDate ? new Date(unitCurrent.endDate).toLocaleDateString() : t("openEnded")}
                  {" · "}{formatRwfLocalized(unitCurrent.monthlyRent, locale)}
                </p>
              ) : <p className="text-body">{t("noActiveTenant")}</p>}
              {unitPast.length > 0 ? (
                <p className="text-[11px] text-faint">
                  {t("previousLabel")}: {unitPast.map((pl, i) => (
                    <span key={pl.id}>{i > 0 ? ", " : ""}<Link href={`/admin/users/${encodeURIComponent(pl.renter.id)}`} className="hover:underline">{pl.renter.name}</Link> (<Link href={`/admin/leases/${encodeURIComponent(pl.id)}`} className="font-mono hover:underline">{pl.id.slice(0, 8)}</Link>)</span>
                  ))}
                </p>
              ) : null}
            </div>
          );
        })}
      </div>
    </section>
  );
}
