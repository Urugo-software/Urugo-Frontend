"use client";

import Image from "next/image";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { ShieldCheck } from "lucide-react";

import type { PropertyCardImageProps } from "@/types";
import { isCloudinaryImageUrl } from "@/utils/cloudinary-image";

function PropertyCardImage({
  propertyId,
  detailHref,
  viewMode = "list",
  image,
  headline,
  isVerified,
  availabilityStatus,
}: PropertyCardImageProps & { viewMode?: "grid" | "list" }) {
  const tCard = useTranslations("properties.card");
  const tStatuses = useTranslations("common.statuses");
  const isAvailable = availabilityStatus.toLowerCase() === "available";

  const imageContent = (
    <>
      <Image
        fill
        src={image}
        alt={headline}
        unoptimized={isCloudinaryImageUrl(image)}
        sizes={
          viewMode === "grid"
            ? "(max-width: 767px) 100vw, (max-width: 1279px) 50vw, 33vw"
            : "(max-width: 640px) 100vw, 210px"
        }
        className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
      />

      <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-60 transition-opacity group-hover:opacity-70 sm:opacity-40" />

      {isVerified && (
        <span className="absolute right-2.5 top-2.5 z-10 inline-flex items-center gap-1 rounded-sm bg-white/95 px-2 py-1 text-[12.5px] font-semibold text-brand shadow-xs">
          <ShieldCheck aria-hidden="true" className="size-3.5" />
          {tStatuses("verified")}
        </span>
      )}

      <div className="absolute bottom-2.5 left-2.5 z-10">
        <span
          className={`inline-flex items-center gap-1 rounded-sm px-2 py-1 text-[12.5px] font-medium uppercase tracking-wide text-white shadow-xs backdrop-blur-sm ${
            isAvailable ? "bg-brand" : "bg-ink/80"
          }`}
        >
          {isAvailable ? tStatuses("available") : tStatuses("occupied")}
        </span>
      </div>
    </>
  );

  const containerClass = `relative block h-48 w-full ${
    viewMode === "list" ? "sm:h-40 sm:w-52" : "sm:h-52"
  } shrink-0 overflow-hidden rounded-xl bg-surface`;

  if (propertyId && detailHref) {
    return (
      <Link
        href={detailHref}
        aria-label={tCard("viewDetailsAria", { headline })}
        className={containerClass}
      >
        {imageContent}
      </Link>
    );
  }

  return <div className={containerClass}>{imageContent}</div>;
}

export default PropertyCardImage;
