"use client";

import { ImagePlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PROPERTY_PHOTO_MAX_COUNT } from "@/utils/property-image-validation";
import type { PropertyGalleryItem } from "@/utils/property-gallery";
import { GalleryPhotoCard } from "./property-gallery/GalleryPhotoCard";
import { usePropertyGallery } from "./property-gallery/usePropertyGallery";

interface PropertyGalleryFieldProps {
  images: PropertyGalleryItem[];
  onChange: (images: PropertyGalleryItem[]) => void;
  /** Error text owned by the parent form (selection or submit validation). */
  error?: string | null;
  onError?: (message: string | null) => void;
  /** True while the form is uploading the selected files. */
  disabled?: boolean;
  maxPhotos?: number;
}

const IMAGE_ACCEPT =
  "image/jpeg,image/jpg,image/png,image/webp,image/gif,.jpg,.jpeg,.png,.webp,.gif";

export function PropertyGalleryField({
  images,
  onChange,
  error,
  onError,
  disabled = false,
  maxPhotos = PROPERTY_PHOTO_MAX_COUNT,
}: PropertyGalleryFieldProps) {
  const { t, addInputRef, handleFiles, removeAt, setCover } = usePropertyGallery({
    images,
    onChange,
    onError,
    maxPhotos,
  });
  const addDisabled = disabled || images.length >= maxPhotos;

  return (
    <div className="min-w-0 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-faint">
          {t("heading", { count: images.length, max: maxPhotos })}
        </span>
        <Button
          type="button"
          variant="outline"
          disabled={addDisabled}
          onClick={() => addInputRef.current?.click()}
          className="h-auto cursor-pointer rounded-none px-3 py-2 text-xs font-semibold"
        >
          <ImagePlus aria-hidden="true" className="size-4" />
          <span>{disabled ? t("uploading") : t("addPhotos")}</span>
        </Button>
        <input
          ref={addInputRef}
          type="file"
          accept={IMAGE_ACCEPT}
          multiple
          disabled={addDisabled}
          className="sr-only"
          tabIndex={-1}
          aria-hidden="true"
          onChange={(event) => {
            void handleFiles(event.target.files);
            event.target.value = "";
          }}
        />
      </div>

      {images.length > 0 ? (
        <div className="grid min-w-0 grid-cols-1 gap-3 min-[420px]:grid-cols-2 sm:grid-cols-3">
          {images.map((item, index) => (
            <GalleryPhotoCard
              key={item.id}
              item={item}
              index={index}
              isCover={index === 0}
              disabled={disabled}
              canAdd={!addDisabled}
              onAdd={() => addInputRef.current?.click()}
              onReplace={(files) => void handleFiles(files, index)}
              onSetCover={() => setCover(index)}
              onRemove={() => removeAt(index)}
            />
          ))}
        </div>
      ) : (
        <p className="border border-dashed border-line bg-surface/40 p-4 text-xs text-body">
          {t("emptyHint")}
        </p>
      )}

      {error && (
        <p role="alert" className="text-xs font-medium text-rose-600">
          {error}
        </p>
      )}
    </div>
  );
}
