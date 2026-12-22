import { useMemo } from "react";
import { useForm, useWatch } from "react-hook-form";
import type { LandlordPropertyItem } from "@/types/landlord";
import { existingPhotosToGalleryItems } from "@/utils/property-gallery";
import { normalizeRwandaDistrict } from "@/utils/rwanda-districts";
import type { PropertyFields } from "./types";

export function usePropertyForm(property?: LandlordPropertyItem) {
  const initialGallery = existingPhotosToGalleryItems(
    property?.gallery && property.gallery.length > 0
      ? property.gallery
      : property?.image
        ? [property.image]
        : [],
  );

  const form = useForm<PropertyFields>({
    defaultValues: {
      name: property?.name ?? "",
      address:
        property?.address ?? property?.location?.split(",")[0]?.trim() ?? "",
      city: property?.city?.trim() || "Kigali",
      province: property?.province?.trim() || "Kigali City",
      district: normalizeRwandaDistrict(property?.district),
      sector: property?.sector ?? "",
      type: property?.type ?? "HOUSE",
      groupId: property?.groupId ?? "",
      hasUnits: property?.hasUnits ?? false,
      unitListingMode: property?.unitListingMode ?? "",
      declaredUnitCount: property?.declaredUnitCount?.toString() ?? "",
      highlights: property?.highlights ?? [],
      expectedRent:
        (
          property?.expectedMonthlyRentRwf ?? property?.monthlyRevenueRwf
        )?.toString() ?? "",
      securityDeposit: property?.securityDepositRwf?.toString() ?? "",
      bedrooms: property?.bedrooms?.toString() ?? "",
      bathrooms: property?.bathrooms?.toString() ?? "",
      availableFrom: property?.availableFrom ?? "",
      description: property?.description ?? "",
      amenities: property?.amenities ?? [],
      costResponsibilities: property?.costResponsibilities ?? {},
      listingStatus: property?.listingStatus ?? "Published",
      gallery: initialGallery,
    },
  });

  const watchedHasUnits = useWatch({ control: form.control, name: "hasUnits" });
  const watchedForm = useWatch({ control: form.control });
  const isMultiUnit = property ? property.hasUnits : watchedHasUnits;
  const isDifferentBuilding =
    isMultiUnit && watchedForm.unitListingMode === "DIFFERENT";
  const isSimilarBuilding =
    isMultiUnit && watchedForm.unitListingMode === "SIMILAR";

  // Keep the original backend listing status for the availability comparison.
  const initialListingStatus = useMemo(
    () => property?.listingStatus ?? "Published",
    [property],
  );

  return {
    form,
    watchedForm,
    isMultiUnit,
    isDifferentBuilding,
    isSimilarBuilding,
    initialListingStatus,
  };
}
