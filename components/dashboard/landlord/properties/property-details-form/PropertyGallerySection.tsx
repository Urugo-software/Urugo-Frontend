import { useTranslations } from "next-intl";
import { Controller } from "react-hook-form";
import { PropertyGalleryField } from "../PropertyGalleryField";
import type { PropertyForm } from "./types";

interface PropertyGallerySectionProps {
  form: PropertyForm;
  isSimilarBuilding: boolean;
  isDifferentBuilding: boolean;
  galleryError: string | null;
  isUploading: boolean;
  onGalleryError: (message: string | null) => void;
}

export function PropertyGallerySection({
  form,
  isSimilarBuilding,
  isDifferentBuilding,
  galleryError,
  isUploading,
  onGalleryError,
}: PropertyGallerySectionProps) {
  const tGallery = useTranslations("landlord.properties.gallery");

  return (
    <div className="border-t border-line pt-5">
      {isSimilarBuilding && (
        <p className="mb-3 text-xs text-body">
          {tGallery("similarBuildingImagesRequired")}
        </p>
      )}
      {isDifferentBuilding && (
        <p className="mb-3 text-xs text-body">
          {tGallery("differentBuildingCoverOptional")}
        </p>
      )}
      <Controller
        control={form.control}
        name="gallery"
        render={({ field }) => (
          <PropertyGalleryField
            images={field.value}
            onChange={field.onChange}
            error={galleryError}
            onError={onGalleryError}
            disabled={isUploading}
          />
        )}
      />
    </div>
  );
}
