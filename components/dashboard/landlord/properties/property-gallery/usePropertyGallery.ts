import { useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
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

let galleryItemSequence = 0;

function nextGalleryItemId(): string {
  galleryItemSequence += 1;
  return `gallery-item-${Date.now()}-${galleryItemSequence}`;
}

interface UsePropertyGalleryOptions {
  images: PropertyGalleryItem[];
  onChange: (images: PropertyGalleryItem[]) => void;
  onError?: (message: string | null) => void;
  maxPhotos?: number;
}

export function usePropertyGallery({
  images,
  onChange,
  onError,
  maxPhotos = PROPERTY_PHOTO_MAX_COUNT,
}: UsePropertyGalleryOptions) {
  const t = useTranslations("landlord.properties.gallery");
  const previewUrls = useRef(new Set<string>());
  const addInputRef = useRef<HTMLInputElement>(null);

  // Release previews that were removed or replaced after upload.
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
    const baseImages =
      replaceIndex === undefined
        ? images
        : images.filter((_, index) => index !== replaceIndex);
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
      return { id: nextGalleryItemId(), url, file } satisfies PropertyGalleryItem;
    });

    onChange(
      replaceIndex === undefined
        ? [...images, ...nextItems]
        : [
            ...baseImages.slice(0, replaceIndex),
            nextItems[0]!,
            ...baseImages.slice(replaceIndex),
          ],
    );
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

  return { t, addInputRef, handleFiles, removeAt, setCover };
}
