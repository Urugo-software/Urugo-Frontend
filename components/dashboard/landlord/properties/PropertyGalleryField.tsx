"use client";

import Image from "next/image";
import { Ellipsis, ImagePlus, Replace, Star, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  PROPERTY_IMAGE_ERROR_KEYS,
  PROPERTY_PHOTO_MAX_COUNT,
  validatePropertyImageBatch,
  type PropertyImageErrorCode,
} from "@/utils/property-image-validation";
import {
  galleryPendingFiles,
  hasDuplicatePropertyImageFiles,
  isPreviewUrl,
  type PropertyGalleryItem,
} from "@/utils/property-gallery";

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

let galleryItemSequence = 0;

function nextGalleryItemId(): string {
  galleryItemSequence += 1;
  return `gallery-item-${Date.now()}-${galleryItemSequence}`;
}

export function PropertyGalleryField({
  images,
  onChange,
  error,
  onError,
  disabled = false,
  maxPhotos = PROPERTY_PHOTO_MAX_COUNT,
}: PropertyGalleryFieldProps) {
  const t = useTranslations("landlord.properties.gallery");
  const previewUrls = useRef(new Set<string>());
  const addInputRef = useRef<HTMLInputElement>(null);
  const replaceInputRefs = useRef(new Map<string, HTMLInputElement>());

  // Revoke object URLs that have been removed or replaced after upload. This
  // runs for the controlled value, so uploaded previews are released without
  // revoking URLs that are still displayed.
  useEffect(() => {
    const active = new Set(
      images.filter((item) => isPreviewUrl(item.url)).map((item) => item.url),
    );
    for (const url of previewUrls.current) {
      if (!active.has(url)) {
        URL.revokeObjectURL(url);
        previewUrls.current.delete(url);
      }
    }
  }, [images]);

  useEffect(() => {
    const urls = previewUrls.current;
    return () => {
      for (const url of urls) URL.revokeObjectURL(url);
      urls.clear();
    };
  }, []);

  function messageFor(code: PropertyImageErrorCode): string {
    return t(PROPERTY_IMAGE_ERROR_KEYS[code]);
  }

  async function handleFiles(fileList: FileList | null, replaceIndex?: number) {
    if (!fileList?.length) return;

    const selected = Array.from(fileList);
    const baseImages = replaceIndex === undefined ? images : images.filter((_, index) => index !== replaceIndex);
    const pending = galleryPendingFiles(baseImages);
    const validationError = validatePropertyImageBatch(
      [...pending, ...selected],
      baseImages.length + selected.length,
    );

    if (validationError) {
      onError?.(messageFor(validationError));
      return;
    }

    if (baseImages.length + selected.length > maxPhotos) {
      onError?.(t("maxPhotosError", { max: maxPhotos }));
      return;
    }

    try {
      if (await hasDuplicatePropertyImageFiles([...pending, ...selected])) {
        onError?.(t("duplicatePhotoError"));
        return;
      }
    } catch {
      onError?.(t("readError"));
      return;
    }

    const nextItems = selected.map((file) => {
      const url = URL.createObjectURL(file);
      previewUrls.current.add(url);
      return {
        id: nextGalleryItemId(),
        url,
        file,
      } satisfies PropertyGalleryItem;
    });

    onChange(replaceIndex === undefined
      ? [...images, ...nextItems]
      : [...baseImages.slice(0, replaceIndex), nextItems[0]!, ...baseImages.slice(replaceIndex)]);
    onError?.(null);
  }

  function removeAt(index: number) {
    const removed = images[index];
    if (removed && isPreviewUrl(removed.url)) {
      URL.revokeObjectURL(removed.url);
      previewUrls.current.delete(removed.url);
    }
    onChange(images.filter((_, itemIndex) => itemIndex !== index));
    onError?.(null);
  }

  function setCover(index: number) {
    const item = images[index];
    if (!item || index === 0) return;
    onChange([item, ...images.filter((_, itemIndex) => itemIndex !== index)]);
    onError?.(null);
  }

  return (
    <div className="min-w-0 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-faint">
          {t("heading", { count: images.length, max: maxPhotos })}
        </span>
        <Button
          type="button"
          variant="outline"
          disabled={disabled || images.length >= maxPhotos}
          onClick={() => addInputRef.current?.click()}
          className="h-auto cursor-pointer rounded-none px-3 py-2 text-xs font-semibold"
        >
          <ImagePlus aria-hidden="true" className="size-4" />
          <span>{disabled ? t("uploading") : t("addPhotos")}</span>
        </Button>
        <input
          ref={addInputRef}
          type="file"
          accept="image/jpeg,image/jpg,image/png,image/webp,image/gif,.jpg,.jpeg,.png,.webp,.gif"
          multiple
          disabled={disabled || images.length >= maxPhotos}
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
            <div
              key={item.id}
              className="group relative min-w-0 overflow-hidden border border-line bg-surface"
            >
              <div className="relative h-28 w-full overflow-hidden">
                <Image
                  src={item.url}
                  alt={t("photoAlt", { index: index + 1 })}
                  fill
                  unoptimized={isPreviewUrl(item.url) || !item.url.startsWith("/")}
                  sizes="(min-width: 640px) 33vw, (min-width: 420px) 50vw, 100vw"
                  className="object-cover"
                />
              </div>
              <div className="flex items-center justify-between gap-1 border-t border-line bg-white px-2 py-1.5">
                {index === 0 ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-blue">
                    <Star aria-hidden="true" className="size-3 fill-current" />
                    {t("coverBadge")}
                  </span>
                ) : <span />}
                <DropdownMenu>
                  <DropdownMenuTrigger
                    render={
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-xs"
                        disabled={disabled}
                        aria-label={t("photoActionsAria", { index: index + 1 })}
                        className="cursor-pointer text-faint hover:text-ink"
                      >
                        <Ellipsis aria-hidden="true" className="size-4" />
                      </Button>
                    }
                  />
                  <DropdownMenuContent align="end" className="min-w-44">
                    <DropdownMenuItem
                      onClick={() => replaceInputRefs.current.get(item.id)?.click()}
                    >
                      <Replace aria-hidden="true" />
                      {t("replacePhoto")}
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      disabled={images.length >= maxPhotos}
                      onClick={() => addInputRef.current?.click()}
                    >
                      <ImagePlus aria-hidden="true" />
                      {t("addPhotos")}
                    </DropdownMenuItem>
                    {index !== 0 && (
                      <DropdownMenuItem onClick={() => setCover(index)}>
                        <Star aria-hidden="true" />
                        {t("setCover")}
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      variant="destructive"
                      onClick={() => removeAt(index)}
                    >
                      <Trash2 aria-hidden="true" />
                      {t("removePhotoMenu", { index: index + 1 })}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
                <input
                  ref={(element) => {
                    if (element) replaceInputRefs.current.set(item.id, element);
                    else replaceInputRefs.current.delete(item.id);
                  }}
                  type="file"
                  accept="image/jpeg,image/jpg,image/png,image/webp,image/gif,.jpg,.jpeg,.png,.webp,.gif"
                  disabled={disabled}
                  className="sr-only"
                  tabIndex={-1}
                  aria-hidden="true"
                  onChange={(event) => {
                    void handleFiles(event.target.files, index);
                    event.target.value = "";
                  }}
                />
              </div>
            </div>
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
