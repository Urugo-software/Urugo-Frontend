import Link from "next/link";
import { CheckCircle2, Eye, Layers, PauseCircle, Pencil, Trash2, UserPlus } from "lucide-react";
import { useTranslations } from "next-intl";
import type { PropertyUnitDto } from "@/api/landlord-properties.api";
import { Button } from "@/components/ui/button";
import type { LandlordServiceMode } from "@/types/landlord";
import { buildAddRenterHref, isUnitEligibleForOnboarding } from "@/utils/tenancy-onboarding-core";

interface UnitRowActionsProps {
  unit: PropertyUnitDto;
  propertyId: string;
  serviceMode: LandlordServiceMode;
  canPublish: boolean;
  availabilityPending: boolean;
  onView: () => void;
  onEdit: () => void;
  onTogglePublish: () => void;
  onToggleActive: () => void;
  onDelete: () => void;
}

export function UnitRowActions({
  unit,
  propertyId,
  serviceMode,
  canPublish,
  availabilityPending,
  onView,
  onEdit,
  onTogglePublish,
  onToggleActive,
  onDelete,
}: UnitRowActionsProps) {
  const tUnits = useTranslations("landlord.properties.units");
  const canAddRenter = serviceMode === "managed" && isUnitEligibleForOnboarding(unit);

  return (
    <div className="flex flex-wrap items-center gap-2">
      {canAddRenter ? (
        <Link
          href={buildAddRenterHref(propertyId, unit.id)}
          className="inline-flex h-8 items-center gap-1.5 bg-brand px-2.5 text-xs font-semibold text-white transition-colors hover:bg-brand/90"
        >
          <UserPlus aria-hidden="true" className="size-3.5" />
          <span>{tUnits("addRenter")}</span>
        </Link>
      ) : serviceMode === "managed" ? (
        <Link
          href={`/landlord/tenancies?property=${encodeURIComponent(propertyId)}&unit=${encodeURIComponent(unit.id)}`}
          className="inline-flex h-8 items-center gap-1.5 border border-line px-2 text-xs font-semibold text-ink hover:bg-surface"
        >
          <Layers aria-hidden="true" className="size-3.5" />
          <span>{tUnits("manageLease")}</span>
        </Link>
      ) : null}
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={onView}
        className="cursor-pointer rounded-none text-xs"
      >
        <Eye aria-hidden="true" className="size-3.5" />
        <span>Details</span>
      </Button>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={onEdit}
        className="cursor-pointer rounded-none text-xs"
      >
        <Pencil aria-hidden="true" className="size-3.5" />
        <span>Edit</span>
      </Button>
      {unit.isActive && (unit.isPublished || canPublish) && (
        <Button
          type="button"
          variant={unit.isPublished ? "outline" : "default"}
          size="sm"
          disabled={availabilityPending}
          onClick={onTogglePublish}
          className="cursor-pointer rounded-none text-xs"
        >
          {unit.isPublished ? (
            <>
              <PauseCircle aria-hidden="true" className="size-3.5" />
              <span>Unpublish</span>
            </>
          ) : (
            <>
              <CheckCircle2 aria-hidden="true" className="size-3.5" />
              <span>Publish</span>
            </>
          )}
        </Button>
      )}
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={availabilityPending}
        onClick={onToggleActive}
        className="cursor-pointer rounded-none text-xs"
      >
        {unit.isActive ? "Deactivate" : "Activate"}
      </Button>
      <Button
        type="button"
        variant="destructive"
        size="sm"
        onClick={onDelete}
        className="cursor-pointer rounded-none text-xs"
      >
        <Trash2 aria-hidden="true" className="size-3.5" />
      </Button>
    </div>
  );
}
