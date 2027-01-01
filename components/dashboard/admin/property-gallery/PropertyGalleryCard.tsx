"use client";

import { Eye, ImageOff, Star } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ApiGalleryProperty } from "@/lib/api/admin-property-gallery.api";
import {
  formatGalleryLocation,
  getMasonryAspectClass,
  getPropertyPhotos,
} from "./gallery-helpers";

interface PropertyGalleryCardProps {
  property: ApiGalleryProperty;
  featuredPosition: number | null;
  canReview: boolean;
  isBusy: boolean;
  onToggleFeature: (property: ApiGalleryProperty) => void;
  onOpenDetail: (property: ApiGalleryProperty) => void;
}

export function PropertyGalleryCard({
  property,
  featuredPosition,
  canReview,
  isBusy,
  onToggleFeature,
  onOpenDetail,
}: PropertyGalleryCardProps) {
  const t = useTranslations("admin.propertyGallery");
  const photo = getPropertyPhotos(property.property_photos)[0] ?? null;
  const aspectClass = getMasonryAspectClass(property.id);
  const location = formatGalleryLocation(property);
  const landlordName = property.landlord?.name?.trim() || "—";
  const isFeatured = property.isFeatured || featuredPosition !== null;
  const orderNumber = property.featuredOrder ?? featuredPosition;

  return (
    <article className="group relative mb-5 break-inside-avoid overflow-hidden border border-line/60 bg-surface">
      <button
        type="button"
        onClick={() => onOpenDetail(property)}
        className="block w-full cursor-pointer text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-inset"
        aria-label={t("viewDetailsAria", { title: property.title })}
      >
        {photo ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={photo}
            alt={property.title}
            loading="lazy"
            className={`${aspectClass} block w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]`}
          />
        ) : (
          <div
            className={`${aspectClass} flex w-full flex-col items-center justify-center gap-2 bg-surface px-4 text-center text-body`}
          >
            <ImageOff aria-hidden="true" className="size-7 opacity-60" />
            <span className="text-xs font-medium">{t("noPhotos")}</span>
          </div>
        )}
      </button>

      {/* Subtle top-left featured order mark — visible at rest only when featured */}
      {isFeatured ? (
        <span
          aria-label={
            orderNumber
              ? t("featuredBadge", { order: orderNumber })
              : t("filterFeatured")
          }
          className="pointer-events-none absolute left-3 top-3 inline-flex items-center gap-1 bg-white/95 px-2 py-0.5 text-[11px] font-bold tabular-nums text-ink"
        >
          <Star aria-hidden="true" className="size-3 fill-ink" />
          {orderNumber ? `#${orderNumber}` : t("filterFeatured")}
        </span>
      ) : null}

      {/* Hover/focus scrim — no info shown at rest */}
      <div className="pointer-events-none absolute inset-0 bg-black/35 opacity-0 transition-opacity duration-200 group-focus-within:opacity-100 group-hover:opacity-100" />

      {/* Top-right minimal white action buttons (hover/focus -> dark brand with white text) */}
      <div className="absolute right-3 top-3 flex items-center gap-1.5 opacity-0 transition-opacity duration-200 group-focus-within:opacity-100 group-hover:opacity-100">
        <button
          type="button"
          onClick={() => onOpenDetail(property)}
          className="flex cursor-pointer items-center gap-1 border border-white bg-white px-2.5 py-1.5 text-[11px] font-semibold text-ink transition-colors hover:border-ink hover:bg-ink hover:text-white"
        >
          <Eye aria-hidden="true" className="size-3" />
          {t("detailsButton")}
        </button>
        {canReview ? (
          <button
            type="button"
            disabled={isBusy || (!isFeatured && !property.eligibleToFeature)}
            onClick={() => onToggleFeature(property)}
            title={
              !isFeatured && !property.eligibleToFeature
                ? t("ineligibleReason")
                : undefined
            }
            className="flex cursor-pointer items-center gap-1 border border-white bg-white px-2.5 py-1.5 text-[11px] font-semibold text-ink transition-colors hover:border-ink hover:bg-ink hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Star
              aria-hidden="true"
              className={`size-3 ${isFeatured ? "fill-current" : ""}`}
            />
            {isFeatured ? t("unfeatureAction") : t("featureAction")}
          </button>
        ) : null}
      </div>

      {/* Bottom-left minimal 2-line property info on hover/focus only */}
      <div className="pointer-events-none absolute inset-x-3.5 bottom-3 opacity-0 transition-opacity duration-200 group-focus-within:opacity-100 group-hover:opacity-100">
        <p className="truncate text-[13px] font-semibold leading-snug text-white">
          {property.title}
        </p>
        <p className="truncate text-[11.5px] leading-snug text-white/85">
          {landlordName} · {location}
        </p>
      </div>
    </article>
  );
}
