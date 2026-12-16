import Image from "next/image";
import Link from "next/link";
import { UserPlus } from "lucide-react";
import { useTranslations } from "next-intl";
import type { PropertyUnitDto } from "@/api/landlord-properties.api";
import { ModalDialog } from "@/components/shared/ModalDialog";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { LandlordServiceMode } from "@/types/landlord";
import { formatRwf } from "@/utils/format";
import { buildAddRenterHref, isUnitEligibleForOnboarding } from "@/utils/tenancy-onboarding-core";

interface UnitDetailsDialogProps {
  unit: PropertyUnitDto | null;
  propertyId: string;
  serviceMode: LandlordServiceMode;
  onClose: () => void;
}

export function UnitDetailsDialog({ unit, propertyId, serviceMode, onClose }: UnitDetailsDialogProps) {
  const tUnits = useTranslations("landlord.properties.units");
  const canAddRenter = Boolean(unit && serviceMode === "managed" && isUnitEligibleForOnboarding(unit));

  return (
    <ModalDialog
      open={Boolean(unit)}
      onClose={onClose}
      title={unit?.displayName ?? "Unit Details"}
      description="Current rental terms, photos, and publication status."
      footer={
        <>
          {canAddRenter && unit && (
            <Link
              href={buildAddRenterHref(propertyId, unit.id)}
              onClick={onClose}
              className={cn(buttonVariants({ variant: "default" }), "h-9 rounded-none text-xs font-semibold")}
            >
              <UserPlus aria-hidden="true" className="size-3.5" />
              <span>{tUnits("addRenter")}</span>
            </Link>
          )}
          <Button type="button" variant="outline" onClick={onClose} className="rounded-none">
            Close
          </Button>
        </>
      }
    >
      {unit && (
        <div className="space-y-3 text-xs text-body">
          {unit.photos.length > 0 && (
            <div className="grid grid-cols-3 gap-2">
              {unit.photos.map((url) => (
                <div
                  key={url}
                  className="relative h-20 border border-line bg-surface"
                >
                  <Image
                    src={url}
                    alt={unit.displayName ?? "Unit"}
                    fill
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          )}
          <div className="grid grid-cols-2 gap-2 border border-line bg-surface/40 p-3">
            <div>
              <strong>Monthly Rent:</strong>{" "}
              {typeof unit.monthlyRent === "number"
                ? formatRwf(unit.monthlyRent)
                : "—"}
            </div>
            <div>
              <strong>Security Deposit:</strong>{" "}
              {typeof unit.securityDeposit === "number"
                ? formatRwf(unit.securityDeposit)
                : "—"}
            </div>
            <div>
              <strong>Initial Months:</strong>{" "}
              {unit.initialPaymentMonths ?? "—"}
            </div>
            <div>
              <strong>Available From:</strong>{" "}
              {unit.availableFrom ? unit.availableFrom.slice(0, 10) : "—"}
            </div>
            <div>
              <strong>Bedrooms:</strong> {unit.bedrooms ?? "—"}
            </div>
            <div>
              <strong>Bathrooms:</strong> {unit.bathrooms ?? "—"}
            </div>
            <div>
              <strong>Type:</strong> {unit.unitType ?? "—"}
            </div>
            <div>
              <strong>Floor:</strong> {unit.floor ?? "—"}
            </div>
          </div>
          {unit.description && <p>{unit.description}</p>}
        </div>
      )}
    </ModalDialog>
  );
}
