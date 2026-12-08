import Link from "next/link";
import { Building2, MapPin, Pencil, UserPlus } from "lucide-react";
import { useTranslations } from "next-intl";
import { PropertyCover } from "@/components/dashboard/landlord/properties/PropertyCover";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { LandlordPropertyItem } from "@/types/landlord";

interface PropertyTenancyHeroProps {
  property: LandlordPropertyItem;
  totalUnits: number;
  occupiedUnits: number;
  canAddRenter: boolean;
}

export function PropertyTenancyHero({
  property,
  totalUnits,
  occupiedUnits,
  canAddRenter,
}: PropertyTenancyHeroProps) {
  const t = useTranslations("landlord.tenancies.propertyView");
  const tBadges = useTranslations("landlord.tenancies.badges");

  const occupancyBadge =
    occupiedUnits === 0
      ? { label: tBadges("Vacant"), tone: "warning" as const }
      : occupiedUnits >= totalUnits
        ? { label: tBadges("Occupied"), tone: "success" as const }
        : { label: tBadges("Partial"), tone: "info" as const };

  return (
    <section className="flex flex-col overflow-hidden border border-line bg-white shadow-2xs sm:flex-row">
      <div className="relative h-44 w-full shrink-0 border-b border-line bg-surface sm:h-auto sm:w-56 sm:border-b-0 sm:border-r">
        <PropertyCover key={property.image ?? property.id} src={property.image} className="h-full w-full" />
      </div>

      <div className="flex min-w-0 flex-1 flex-col justify-between gap-4 p-5 sm:p-6">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h1 className="truncate text-xl font-bold tracking-tight text-ink sm:text-2xl">
              {property.name}
            </h1>
            <StatusBadge label={occupancyBadge.label} tone={occupancyBadge.tone} />
          </div>

          <p className="inline-flex items-center gap-1.5 text-sm text-body">
            <MapPin aria-hidden="true" className="size-4 shrink-0 text-faint" />
            <span>
              {property.location}
              {property.hasUnits && totalUnits > 0 ? t("unitsSuffix", { count: totalUnits }) : ""}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 border-t border-line pt-4">
          {canAddRenter && (
            <Link
              href="/landlord/renters/add"
              className={cn(buttonVariants({ variant: "default" }), "h-9 rounded-none text-xs font-semibold")}
            >
              <UserPlus aria-hidden="true" className="size-3.5" />
              <span>{t("addRenter")}</span>
            </Link>
          )}
          <Link
            href={`/landlord/properties/${encodeURIComponent(property.id)}`}
            className={cn(buttonVariants({ variant: "outline" }), "h-9 rounded-none text-xs font-semibold")}
          >
            <Building2 aria-hidden="true" className="size-3.5" />
            <span>{t("manageProperty")}</span>
          </Link>
          <Link
            href={`/landlord/properties/${encodeURIComponent(property.id)}/edit`}
            className={cn(buttonVariants({ variant: "outline" }), "h-9 rounded-none text-xs font-semibold")}
          >
            <Pencil aria-hidden="true" className="size-3.5" />
            <span>{t("editProperty")}</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
