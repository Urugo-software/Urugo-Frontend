import type { StaticImageData } from "next/image";

/**
 * Returns true only for HTTPS URLs hosted directly on Cloudinary's CDN.
 * Non-Cloudinary URLs, relative assets, and StaticImageData keep Next.js optimization.
 */
export function isCloudinaryImageUrl(
  src: string | StaticImageData | null | undefined,
): boolean {
  if (typeof src !== "string") return false;
  const trimmed = src.trim();
  if (!trimmed.startsWith("https://")) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" && parsed.hostname === "res.cloudinary.com";
  } catch {
    return false;
  }
}
