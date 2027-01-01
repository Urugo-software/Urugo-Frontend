"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import { useTranslations } from "next-intl";
import { ModalDialog } from "@/components/shared/ModalDialog";
import { Button } from "@/components/ui/button";
import type { AdminPropertyRecord } from "@/types/admin";
import {
  getEligibilityReasonKey,
  getPropertyGalleryPhotos,
  isPropertyEligibleToFeature,
} from "./gallery-helpers";

interface PropertyGalleryDetailModalProps {
  property: AdminPropertyRecord | null;
  featuredPosition: number | null;
  onClose: () => void;
  onToggleFeature: (property: AdminPropertyRecord) => void;
}

export function PropertyGalleryDetailModal({
  property,
  featuredPosition,
  onClose,
  onToggleFeature,
}: PropertyGalleryDetailModalProps) {
  const t = useTranslations("admin.propertyGallery");
  const tActions = useTranslations("common.actions");
  const [selectedPhotoIdx, setSelectedPhotoIdx] = useState(0);

  if (!property) return null;

  const photos = getPropertyGalleryPhotos(property.id);
  const activePhoto = photos[selectedPhotoIdx] ?? photos[0]!;
  const eligible = isPropertyEligibleToFeature(property);
  const reasonKey = getEligibilityReasonKey(property);
  const isFeatured = featuredPosition !== null;

  return (
    <ModalDialog
      open={Boolean(property)}
      onClose={() => {
        setSelectedPhotoIdx(0);
        onClose();
      }}
      title={property.title}
      description={property.location}
      maxWidthClassName="max-w-2xl"
      footer={
        <>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setSelectedPhotoIdx(0);
              onClose();
            }}
            className="h-9 rounded-none border-line text-xs font-semibold"
          >
            {tActions("close")}
          </Button>
          <Button
            type="button"
            disabled={!isFeatured && !eligible}
            onClick={() => onToggleFeature(property)}
            className="h-9 rounded-none border border-ink bg-white px-4 text-xs font-semibold text-ink transition-colors hover:bg-ink hover:text-white disabled:opacity-50"
          >
            <Star
              aria-hidden="true"
              className={`mr-1.5 size-3.5 ${isFeatured ? "fill-current" : ""}`}
            />
            {isFeatured ? t("unfeatureAction") : t("featureAction")}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="space-y-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={activePhoto}
            alt={property.title}
            className="aspect-[16/10] w-full border border-line object-cover"
          />
          <div className="grid grid-cols-3 gap-2">
            {photos.map((src, idx) => (
              <button
                key={`${src}-${idx}`}
                type="button"
                onClick={() => setSelectedPhotoIdx(idx)}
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
        </div>

        <dl className="grid gap-3 border-t border-line pt-3 text-xs sm:grid-cols-2">
          <div>
            <dt className="text-body">{t("detailPropertyId")}</dt>
            <dd className="mt-0.5 font-mono font-semibold text-ink">
              {property.id}
            </dd>
          </div>
          <div>
            <dt className="text-body">{t("detailLandlord")}</dt>
            <dd className="mt-0.5 font-semibold text-ink">
              {property.landlordName}
            </dd>
          </div>
          <div>
            <dt className="text-body">{t("detailLocation")}</dt>
            <dd className="mt-0.5 font-semibold text-ink">
              {property.location}
            </dd>
          </div>
          <div>
            <dt className="text-body">{t("detailType")}</dt>
            <dd className="mt-0.5 font-semibold text-ink">{property.type}</dd>
          </div>
          <div>
            <dt className="text-body">{t("detailListingStatus")}</dt>
            <dd className="mt-0.5 font-semibold text-ink">
              {property.listingStatus} · {property.verification}
              {property.isSuspended ? ` · ${t("suspendedLabel")}` : ""}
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
                ? t("featuredBadge", { order: featuredPosition })
                : t("notFeaturedBadge")}
            </dd>
          </div>
        </dl>

        {!isFeatured && reasonKey ? (
          <p className="text-xs font-medium text-amber-700">
            {t(reasonKey)}
          </p>
        ) : null}
      </div>
    </ModalDialog>
  );
}
