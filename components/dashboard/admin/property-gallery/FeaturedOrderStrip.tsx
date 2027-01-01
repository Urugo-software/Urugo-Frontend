"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, GripVertical, ImageOff, X } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ApiGalleryProperty } from "@/lib/api/admin-property-gallery.api";
import { formatGalleryLocation, getPropertyPhotos } from "./gallery-helpers";

interface FeaturedOrderStripProps {
  featuredProperties: ApiGalleryProperty[];
  canReview: boolean;
  isBusy: boolean;
  totalFeatured: number;
  onReorder: (fromIndex: number, toIndex: number) => void;
  onUnfeature: (property: ApiGalleryProperty) => void;
  onOpenDetail: (property: ApiGalleryProperty) => void;
}

export function FeaturedOrderStrip({
  featuredProperties,
  canReview,
  isBusy,
  totalFeatured,
  onReorder,
  onUnfeature,
  onOpenDetail,
}: FeaturedOrderStripProps) {
  const t = useTranslations("admin.propertyGallery");
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [overIndex, setOverIndex] = useState<number | null>(null);

  const canDrag = canReview && !isBusy && totalFeatured === featuredProperties.length;

  return (
    <section className="space-y-3 border border-line bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-2.5">
        <div>
          <h3 className="text-[13px] font-bold text-ink">
            {t("featuredOrderTitle")}
          </h3>
          <p className="text-xs text-body">{t("featuredOrderDesc")}</p>
        </div>
        <span className="text-xs font-semibold tabular-nums text-ink">
          {t("featuredOrderCount", { count: totalFeatured })}
        </span>
      </div>

      {totalFeatured > featuredProperties.length ? (
        <p className="text-xs font-medium text-amber-800">
          {t("featuredLimitWarning", {
            loaded: featuredProperties.length,
            total: totalFeatured,
          })}
        </p>
      ) : null}

      {featuredProperties.length === 0 ? (
        <p className="border border-line bg-surface/30 px-4 py-6 text-center text-xs text-body">
          {t("featuredEmpty")}
        </p>
      ) : (
        <ol className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {featuredProperties.map((property, index) => {
            const thumb = getPropertyPhotos(property.property_photos)[0] ?? null;
            const location = formatGalleryLocation(property);
            const isDragging = dragIndex === index;
            const isDropTarget =
              overIndex === index && dragIndex !== null && dragIndex !== index;

            return (
              <li
                key={property.id}
                draggable={canDrag}
                onDragStart={(e) => {
                  if (!canDrag) return;
                  setDragIndex(index);
                  e.dataTransfer.effectAllowed = "move";
                  e.dataTransfer.setData("text/plain", String(index));
                }}
                onDragOver={(e) => {
                  if (!canDrag) return;
                  e.preventDefault();
                  e.dataTransfer.dropEffect = "move";
                  if (overIndex !== index) setOverIndex(index);
                }}
                onDragLeave={() => {
                  if (overIndex === index) setOverIndex(null);
                }}
                onDrop={(e) => {
                  if (!canDrag) return;
                  e.preventDefault();
                  const from =
                    dragIndex ?? Number(e.dataTransfer.getData("text/plain"));
                  if (Number.isInteger(from) && from !== index) {
                    onReorder(from, index);
                  }
                  setDragIndex(null);
                  setOverIndex(null);
                }}
                onDragEnd={() => {
                  setDragIndex(null);
                  setOverIndex(null);
                }}
                className={`flex items-center gap-2.5 border p-2 transition-colors ${
                  isDropTarget
                    ? "border-ink bg-surface"
                    : isDragging
                      ? "border-ink opacity-60"
                      : "border-line bg-white"
                }`}
              >
                {canReview ? (
                  <span
                    aria-hidden="true"
                    className={`text-body ${
                      canDrag
                        ? "cursor-grab active:cursor-grabbing"
                        : "opacity-40"
                    }`}
                    title={t("dragHint")}
                  >
                    <GripVertical className="size-4" />
                  </span>
                ) : null}
                <span className="w-5 shrink-0 text-center text-xs font-bold tabular-nums text-ink">
                  #{property.featuredOrder ?? index + 1}
                </span>
                <button
                  type="button"
                  onClick={() => onOpenDetail(property)}
                  className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 text-left"
                >
                  {thumb ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={thumb}
                      alt={property.title}
                      className="size-10 shrink-0 object-cover"
                    />
                  ) : (
                    <span className="flex size-10 shrink-0 items-center justify-center border border-line bg-surface text-body">
                      <ImageOff aria-hidden="true" className="size-4" />
                    </span>
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-ink">
                      {property.title}
                    </p>
                    <p className="truncate text-[11px] text-body">{location}</p>
                  </div>
                </button>
                {canReview ? (
                  <div className="flex shrink-0 items-center gap-0.5">
                    <button
                      type="button"
                      disabled={!canDrag || index === 0}
                      aria-label={t("moveUp", { title: property.title })}
                      onClick={() => onReorder(index, index - 1)}
                      className="cursor-pointer p-1 text-body hover:text-ink disabled:cursor-not-allowed disabled:opacity-30"
                    >
                      <ArrowUp aria-hidden="true" className="size-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={
                        !canDrag || index === featuredProperties.length - 1
                      }
                      aria-label={t("moveDown", { title: property.title })}
                      onClick={() => onReorder(index, index + 1)}
                      className="cursor-pointer p-1 text-body hover:text-ink disabled:cursor-not-allowed disabled:opacity-30"
                    >
                      <ArrowDown aria-hidden="true" className="size-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      aria-label={t("unfeatureAction")}
                      onClick={() => onUnfeature(property)}
                      className="cursor-pointer p-1 text-body hover:text-rose-700 disabled:cursor-not-allowed disabled:opacity-30"
                    >
                      <X aria-hidden="true" className="size-3.5" />
                    </button>
                  </div>
                ) : null}
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
