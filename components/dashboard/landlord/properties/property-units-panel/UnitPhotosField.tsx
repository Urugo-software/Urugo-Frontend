import { Eye } from "lucide-react";
import { useTranslations } from "next-intl";
import type { UnitListingMode } from "@/api/landlord-properties.api";
import { Button } from "@/components/ui/button";
import type { PropertyGalleryItem } from "@/utils/property-gallery";
import { PropertyGalleryField } from "../PropertyGalleryField";
import type { UnitFormState } from "./types";

interface UnitPhotosFieldProps {
  form: UnitFormState;
  unitListingMode: UnitListingMode | null;
  galleryError: string | null;
  isUploading: boolean;
  onGalleryChange: (photos: PropertyGalleryItem[]) => void;
  onGalleryError: (message: string | null) => void;
  onOpenPreview: () => void;
}

export function UnitPhotosField({
  form,
  unitListingMode,
  galleryError,
  isUploading,
  onGalleryChange,
  onGalleryError,
  onOpenPreview,
}: UnitPhotosFieldProps) {
  const tUnits = useTranslations("landlord.properties.units");
  const isDifferent = unitListingMode === "DIFFERENT";

  return (
    <>
      {isDifferent ? (
        <>
          <PropertyGalleryField
            images={form.photos}
            onChange={onGalleryChange}
            error={galleryError}
            onError={onGalleryError}
            disabled={isUploading}
          />
          <p className="text-xs text-body">{tUnits("unitPhotoRequired")}</p>
        </>
      ) : (
        <p className="text-xs text-body">
          {tUnits("sharedBuildingImagesNote")}
        </p>
      )}
      {isDifferent && (
        <section className="space-y-2 border-t border-line pt-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-ink">
                {tUnits("previewHeading")}
              </h3>
              <p className="mt-1 text-xs text-body">{tUnits("previewNote")}</p>
            </div>
            <Button
              type="button"
              variant="outline"
              onClick={onOpenPreview}
              className="rounded-none"
            >
              <Eye aria-hidden="true" className="size-4" />
              {tUnits("openFullPreview")}
            </Button>
          </div>
        </section>
      )}
    </>
  );
}
