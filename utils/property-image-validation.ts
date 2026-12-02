/**
 * Frontend mirror of the backend property-image declaration rules.
 *
 * The backend remains authoritative for content-signature verification. These
 * checks reject unsupported declarations, empty files, and request limits
 * before a multipart request is sent.
 */

export const PROPERTY_IMAGE_MAX_BYTES = 5 * 1024 * 1024;
export const PROPERTY_IMAGE_MAX_FILES = 10;
export const PROPERTY_IMAGE_MAX_TOTAL_BYTES = 40 * 1024 * 1024;
export const PROPERTY_PHOTO_MAX_COUNT = 10;

export type PropertyImageErrorCode =
  | "unsupportedType"
  | "typeMismatch"
  | "emptyFile"
  | "fileTooLarge"
  | "tooManyFiles"
  | "totalSizeTooLarge";

/** Translation keys under `landlord.properties.gallery`. */
export const PROPERTY_IMAGE_ERROR_KEYS: Record<PropertyImageErrorCode, string> = {
  unsupportedType: "invalidTypeError",
  typeMismatch: "mismatchTypeError",
  emptyFile: "emptyFileError",
  fileTooLarge: "maxSizeError",
  tooManyFiles: "maxPhotosError",
  totalSizeTooLarge: "totalSizeError",
};

type PropertyImageFormat = "jpeg" | "png" | "webp" | "gif";

const MIME_TO_FORMAT: Record<string, PropertyImageFormat> = {
  "image/jpeg": "jpeg",
  "image/jpg": "jpeg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

const FORMAT_EXTENSIONS: Record<PropertyImageFormat, readonly string[]> = {
  jpeg: ["jpg", "jpeg"],
  png: ["png"],
  webp: ["webp"],
  gif: ["gif"],
};

function extensionOf(fileName: string): string {
  const dot = fileName.lastIndexOf(".");
  return dot >= 0 ? fileName.slice(dot + 1).toLowerCase() : "";
}

function declaredFormat(file: File): PropertyImageFormat | null {
  const mime = file.type.split(";")[0]?.trim().toLowerCase() ?? "";
  return MIME_TO_FORMAT[mime] ?? null;
}

export function getPropertyImageErrorCode(
  file: File,
): PropertyImageErrorCode | null {
  if (file.size === 0) return "emptyFile";
  if (file.size > PROPERTY_IMAGE_MAX_BYTES) return "fileTooLarge";

  const format = declaredFormat(file);
  if (!format) return "unsupportedType";

  if (!FORMAT_EXTENSIONS[format].includes(extensionOf(file.name))) {
    return "typeMismatch";
  }

  return null;
}

/**
 * Validate a complete pending upload batch. `finalCount` is the number of
 * photos that will remain on the property/unit after this batch is added, so
 * retained existing photos count toward the ten-photo ceiling.
 */
export function validatePropertyImageBatch(
  files: readonly File[],
  finalCount = files.length,
): PropertyImageErrorCode | null {
  if (finalCount > PROPERTY_PHOTO_MAX_COUNT) return "tooManyFiles";

  const totalBytes = files.reduce((sum, file) => sum + file.size, 0);
  if (totalBytes > PROPERTY_IMAGE_MAX_TOTAL_BYTES) return "totalSizeTooLarge";

  for (const file of files) {
    const error = getPropertyImageErrorCode(file);
    if (error) return error;
  }

  return null;
}
