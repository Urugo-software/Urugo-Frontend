"use client";

import { useState } from "react";
import { ImageOff, Star } from "lucide-react";
import { useTranslations } from "next-intl";
import { ModalDialog } from "@/components/shared/ModalDialog";
import { Button } from "@/components/ui/button";
import type { ApiGalleryProperty } from "@/lib/api/admin-property-gallery.api";
import { formatGalleryLocation, getPropertyPhotos } from "./gallery-helpers";

interface PropertyGalleryDetailModalProps {
  property: ApiGalleryProperty | null;
  featuredPosition: number | null;
  canReview: boolean;
  isBusy: boolean;
  onClose: () => void;
  onToggleFeature: (property: ApiGalleryProperty) => void;
}

export function PropertyGalleryDetailModal({
  property,
  featuredPosition,
  canReview,
  isBusy,
  onClose,
  onToggleFeature,
}: PropertyGalleryDetailModalProps) {
  const t = useTranslations("admin.propertyGallery");
  const tActions = useTranslations("common.actions");
  const [photoSelection, setPhotoSelection] = useState<{
    propertyId: string | null;
    index: number;
  }>({ propertyId: property?.id ?? null, index: 0 });

  if (!property) return null;

  const selectedPhotoIdx =
    photoSelection.propertyId === property.id ? photoSelection.index : 0;
  const photos = getPropertyPhotos(property.property_photos);
  const activePhoto = photos[selectedPhotoIdx] ?? photos[0] ?? null;
  const location = formatGalleryLocation(property);
  const landlordName = property.landlord?.name?.trim() || "—";
  const isFeatured = property.isFeatured || featuredPosition !== null;
  const orderNumber = property.featuredOrder ?? featuredPosition;

  return (
    <ModalDialog
      open={Boolean(property)}
      onClose={() => {
        setPhotoSelection({ propertyId: null, index: 0 });
        onClose();
      }}
      title={property.title}
      description={location}
      maxWidthClassName="max-w-2xl"
      footer={
        <>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setPhotoSelection({ propertyId: null, index: 0 });
              onClose();
            }}
            className="h-9 rounded-none border-line bg-white text-xs font-semibold text-ink hover:bg-surface"
          >
            {tActions("close")}
          </Button>
          {canReview ? (
            <Button
              type="button"
              disabled={isBusy || (!isFeatured && !property.eligibleToFeature)}
              onClick={() => onToggleFeature(property)}
              className="h-9 rounded-none border border-ink bg-white px-4 text-xs font-semibold text-ink transition-colors hover:bg-ink hover:text-white disabled:opacity-50"
            >
              <Star
                aria-hidden="true"
                className={`mr-1.5 size-3.5 ${isFeatured ? "fill-current" : ""}`}
              />
              {isFeatured ? t("unfeatureAction") : t("featureAction")}
            </Button>
          ) : null}
        </>
      }
    >
      <div className="space-y-4">
        {activePhoto ? (
          <div className="space-y-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={activePhoto}
              alt={property.title}
              className="aspect-[16/10] w-full border border-line object-cover"
            />
            {photos.length > 1 ? (
              <div className="grid grid-cols-4 gap-2">
                {photos.map((src, idx) => (
                  <button
                    key={`${src}-${idx}`}
                    type="button"
                    onClick={() =>
                      setPhotoSelection({ propertyId: property.id, index: idx })
                    }
                    className={`cursor-pointer overflow-hidden border ${
                      idx === selectedPhotoIdx ? "border-ink" : "border-line"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={src}
                      alt={`${property.title} ${idx + 1}`}
                      className="aspect-[16/10] w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            ) : null}
          </div>
        ) : (
          <div className="flex aspect-[16/10] w-full flex-col items-center justify-center gap-2 border border-line bg-surface text-body">
            <ImageOff aria-hidden="true" className="size-8 opacity-60" />
            <span className="text-xs font-medium">{t("noPhotos")}</span>
          </div>
        )}

        <dl className="grid gap-3 border-t border-line pt-3 text-xs sm:grid-cols-2">
          <div>
            <dt className="text-body">{t("detailPropertyId")}</dt>
            <dd className="mt-0.5 font-mono font-semibold text-ink">
              {property.id}
            </dd>
          </div>
          <div>
            <dt className="text-body">{t("detailLandlord")}</dt>
            <dd className="mt-0.5 font-semibold text-ink">{landlordName}</dd>
          </div>
          <div>
            <dt className="text-body">{t("detailLocation")}</dt>
            <dd className="mt-0.5 font-semibold text-ink">{location}</dd>
          </div>
          {property.propety_number ? (
            <div>
              <dt className="text-body">{t("detailPropertyNumber")}</dt>
              <dd className="mt-0.5 font-mono font-semibold text-ink">
                {property.propety_number}
              </dd>
            </div>
          ) : null}
          <div>
            <dt className="text-body">{t("detailListingStatus")}</dt>
            <dd className="mt-0.5 font-semibold text-ink">
              {property.status} · {property.moderationStatus}
              {!property.isActive ? ` · ${t("inactiveLabel")}` : ""}
            </dd>
          </div>
          <div>
            <dt className="text-body">{t("detailFeaturedStatus")}</dt>
            <dd
              className={`mt-0.5 font-semibold ${
                isFeatured ? "text-ink" : "text-body"
              }`}
            >
              {isFeatured
                ? orderNumber
                  ? t("featuredBadge", { order: orderNumber })
                  : t("filterFeatured")
                : t("notFeaturedBadge")}
            </dd>
          </div>
        </dl>

        {!isFeatured && !property.eligibleToFeature ? (
          <p className="text-xs font-medium text-amber-700">
            {t("ineligibleReason")}
          </p>
        ) : null}
      </div>
    </ModalDialog>
  );
}
