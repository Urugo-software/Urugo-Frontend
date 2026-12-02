/**
 * Gallery state used while a property or unit form is open.
 *
 * `file` is present only for a locally selected image that has not been
 * uploaded yet. Once the upload succeeds the item keeps the returned remote
 * URL and signed `token`, and `file` is removed so retries never re-upload the
 * same bytes.
 */
export interface PropertyGalleryItem {
  id: string;
  url: string;
  file?: File;
  token?: string;
}

export function existingPhotosToGalleryItems(
  urls: readonly string[],
): PropertyGalleryItem[] {
  return urls.map((url, index) => ({
    id: `existing-${index}-${url}`,
    url,
  }));
}

export function galleryItemsToPhotoUrls(
  items: readonly PropertyGalleryItem[],
): string[] {
  return items.map((item) => item.url);
}

export function galleryItemsToMediaTokens(
  items: readonly PropertyGalleryItem[],
): string[] {
  return items.flatMap((item) => (item.token ? [item.token] : []));
}

export function galleryPendingFiles(
  items: readonly PropertyGalleryItem[],
): File[] {
  return items.flatMap((item) => (item.file ? [item.file] : []));
}

/** Compare bytes so distinct files with identical metadata are not rejected. */
export async function hasDuplicatePropertyImageFiles(files: readonly File[]): Promise<boolean> {
  const contents = await Promise.all(files.map((file) => file.arrayBuffer()));
  for (let left = 0; left < contents.length; left += 1) {
    for (let right = left + 1; right < contents.length; right += 1) {
      const a = new Uint8Array(contents[left]!);
      const b = new Uint8Array(contents[right]!);
      if (a.length === b.length && a.every((byte, index) => byte === b[index])) return true;
    }
  }
  return false;
}

export function isPreviewUrl(url: string): boolean {
  return url.startsWith("blob:");
}

/**
 * Legacy fallback for mock-backed screens that persist selected images without
 * the upload endpoint. Property and unit form saves must upload first and must
 * never persist a data URL.
 */
export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("Could not read the selected image."));
    };
    reader.onerror = () =>
      reject(reader.error ?? new Error("Could not read the selected image."));
    reader.readAsDataURL(file);
  });
}
