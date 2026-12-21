"use client";

import { Building2, CheckCircle2, MapPin } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { StatusBadge } from "@/components/shared/StatusBadge";
import type { AppLocale } from "@/i18n/config";
import { formatRwfLocalized } from "@/i18n/formatting";
import type { RenterLeaseDetailDto } from "@/lib/api/renter.api";
import { cn } from "@/lib/utils";
import {
  formatLeasePropertyAddress,
  mapBackendLeaseStatusToLabel,
} from "@/utils/renter-core";

interface RenterPropertyListProps {
  leases: RenterLeaseDetailDto[];
  activeLeaseId: string | null;
  onSelect: (leaseId: string) => void;
}

export function RenterPropertyList({
  leases,
  activeLeaseId,
  onSelect,
}: RenterPropertyListProps) {
  const t = useTranslations("renter.property.list");
  const locale = useLocale() as AppLocale;

  return (
    <section aria-label={t("ariaLabel")} className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-ink">{t("title")}</h2>
        <span className="text-sm text-faint">
          {t("count", { count: leases.length })}
        </span>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {leases.map((item) => {
          const isSelected = item.id === activeLeaseId;
          const unitName = item.unit?.displayName?.trim();
          const title = unitName
            ? `${item.property.title} · ${unitName}`
            : item.property.title;
          const address = formatLeasePropertyAddress(item.property);
          const statusLabel = mapBackendLeaseStatusToLabel(item.status);
          const tone = item.isActive ? "success" : "neutral";

          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelect(item.id)}
              className={cn(
                "flex flex-col justify-between gap-3 border p-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue",
                isSelected
                  ? "border-brand-blue bg-brand-blue/5 shadow-2xs"
                  : "border-line bg-white hover:border-brand-blue/50 hover:bg-surface/40",
              )}
            >
              <div className="space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-sm font-bold text-ink">
                    <Building2 aria-hidden="true" className="size-4 shrink-0 text-brand-blue" />
                    <span className="line-clamp-1">{title}</span>
                  </span>
                  {isSelected ? (
                    <CheckCircle2
                      aria-label={t("selected")}
                      className="size-4 shrink-0 text-brand-blue"
                    />
                  ) : null}
                </div>
                {address ? (
                  <p className="flex items-center gap-1.5 text-sm text-body">
                    <MapPin aria-hidden="true" className="size-3.5 shrink-0 text-faint" />
                    <span className="line-clamp-1">{address}</span>
                  </p>
                ) : null}
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-line pt-2.5">
                <span className="font-ibm text-sm font-semibold text-ink">
                  {formatRwfLocalized(item.monthlyRent, locale)}
                </span>
                <StatusBadge label={statusLabel} tone={tone} />
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
