import Link from "next/link";
import { ArrowLeft, Layers, Pencil, UserPlus } from "lucide-react";
import { useTranslations } from "next-intl";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { LandlordPropertyItem, LandlordServiceMode } from "@/types/landlord";
import {
  buildAddRenterHref,
  isPropertyEligibleForOnboarding,
} from "@/utils/tenancy-onboarding-core";

interface PropertyDetailsHeaderProps {
  property: LandlordPropertyItem;
  group?: { id: string; name: string };
  serviceMode: LandlordServiceMode;
}

export function PropertyDetailsHeader({
  property,
  group,
  serviceMode,
}: PropertyDetailsHeaderProps) {
  const t = useTranslations("landlord.properties.details");
  const isManagedStandalone = serviceMode === "managed" && !property.hasUnits;
  const canAddRenter =
    isManagedStandalone && isPropertyEligibleForOnboarding(property);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <Link
        href={
          group
            ? `/landlord/properties/groups/${encodeURIComponent(group.id)}`
            : "/landlord/properties"
        }
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-body hover:text-ink hover:underline"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        <span>
          {group ? t("backToGroup", { name: group.name }) : t("backToProperties")}
        </span>
      </Link>

      <div className="flex flex-wrap items-center gap-2">
        <Link
          href={`/landlord/properties/${encodeURIComponent(property.id)}/edit`}
          className={cn(
            buttonVariants({ variant: "outline" }),
            "h-9 rounded-none text-xs font-semibold",
          )}
        >
          <Pencil aria-hidden="true" className="size-3.5" />
          <span>{t("editProperty")}</span>
        </Link>
        {canAddRenter && (
          <Link
            href={buildAddRenterHref(property.id)}
            className={cn(
              buttonVariants({ variant: "default" }),
              "h-9 rounded-none text-xs font-semibold",
            )}
          >
            <UserPlus aria-hidden="true" className="size-3.5" />
            <span>{t("addRenter")}</span>
          </Link>
        )}
        {isManagedStandalone && (
          <Link
            href={`/landlord/tenancies?property=${encodeURIComponent(property.id)}`}
            className={cn(
              buttonVariants({ variant: canAddRenter ? "outline" : "default" }),
              "h-9 rounded-none text-xs font-semibold",
            )}
          >
            <Layers aria-hidden="true" className="size-3.5" />
            <span>{t("manageLease")}</span>
          </Link>
        )}
      </div>
    </div>
  );
}
