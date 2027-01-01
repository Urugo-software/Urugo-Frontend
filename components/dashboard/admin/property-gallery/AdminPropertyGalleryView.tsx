"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import toast from "react-hot-toast";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAdminWorkspace } from "@/store/admin-workspace.store";
import type { AdminPropertyRecord } from "@/types/admin";
import { AdminShellSection } from "../shared/AdminShellSection";
import { FeaturedOrderStrip } from "./FeaturedOrderStrip";
import {
  getEligibilityReasonKey,
  isPropertyEligibleToFeature,
  reorderIds,
} from "./gallery-helpers";
import { PropertyGalleryCard } from "./PropertyGalleryCard";
import { PropertyGalleryDetailModal } from "./PropertyGalleryDetailModal";

type FeaturedFilter = "all" | "featured" | "not_featured";

export function AdminPropertyGalleryView() {
  const t = useTranslations("admin.propertyGallery");
  const tCommon = useTranslations("admin.common");

  const properties = useAdminWorkspace((s) => s.properties);
  const publicContent = useAdminWorkspace((s) => s.publicContent);
  const updatePublicContent = useAdminWorkspace((s) => s.updatePublicContent);

  const [search, setSearch] = useState("");
  const [featuredFilter, setFeaturedFilter] = useState<FeaturedFilter>("all");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [locationFilter, setLocationFilter] = useState("ALL");
  const [detailPropertyId, setDetailPropertyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    kind: "success" | "error";
    text: string;
  } | null>(null);

  const featuredIds = publicContent.featuredPropertyIds;
  const featuredSet = useMemo(() => new Set(featuredIds), [featuredIds]);

  const propertyById = useMemo(
    () => new Map(properties.map((p) => [p.id, p])),
    [properties],
  );

  // Preserve manual order and keep only properties that still exist and are eligible.
  const featuredProperties = useMemo(
    () =>
      featuredIds
        .map((id) => propertyById.get(id))
        .filter((p): p is AdminPropertyRecord => Boolean(p)),
    [featuredIds, propertyById],
  );

  const propertyTypes = useMemo(
    () => [...new Set(properties.map((p) => p.type))].sort(),
    [properties],
  );

  const locations = useMemo(
    () => [...new Set(properties.map((p) => p.district || p.location))].sort(),
    [properties],
  );

  const filteredProperties = useMemo(() => {
    const q = search.trim().toLowerCase();
    return properties.filter((p) => {
      if (featuredFilter === "featured" && !featuredSet.has(p.id)) return false;
      if (featuredFilter === "not_featured" && featuredSet.has(p.id)) return false;
      if (typeFilter !== "ALL" && p.type !== typeFilter) return false;
      const locKey = p.district || p.location;
      if (locationFilter !== "ALL" && locKey !== locationFilter) return false;
      if (q) {
        const match =
          p.title.toLowerCase().includes(q) ||
          p.landlordName.toLowerCase().includes(q) ||
          p.id.toLowerCase().includes(q) ||
          p.location.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [properties, featuredFilter, featuredSet, typeFilter, locationFilter, search]);

  const saveFeaturedOrder = (nextIds: string[], reason: string, successText: string) => {
    setFeedback(null);
    try {
      updatePublicContent(
        { ...publicContent, featuredPropertyIds: nextIds },
        reason,
      );
      setFeedback({ kind: "success", text: successText });
      toast.success(successText);
    } catch (error) {
      const msg =
        error instanceof Error ? error.message : tCommon("actionFailed");
      setFeedback({ kind: "error", text: msg });
      toast.error(msg);
    }
  };

  const handleToggleFeature = (property: AdminPropertyRecord) => {
    const isCurrentlyFeatured = featuredSet.has(property.id);
    if (isCurrentlyFeatured) {
      const nextIds = featuredIds.filter((id) => id !== property.id);
      saveFeaturedOrder(
        nextIds,
        `Unfeatured property ${property.id} from gallery`,
        t("unfeaturedToast", { title: property.title }),
      );
      return;
    }

    if (!isPropertyEligibleToFeature(property)) {
      const reasonKey = getEligibilityReasonKey(property);
      const msg = reasonKey ? t(reasonKey) : t("ineligibleBadge");
      setFeedback({ kind: "error", text: msg });
      toast.error(msg);
      return;
    }

    const nextIds = [...featuredIds, property.id];
    saveFeaturedOrder(
      nextIds,
      `Featured property ${property.id} from gallery`,
      t("featuredToast", { title: property.title }),
    );
  };

  const handleReorder = (fromIndex: number, toIndex: number) => {
    const nextIds = reorderIds(featuredIds, fromIndex, toIndex);
    if (nextIds === featuredIds) return;
    saveFeaturedOrder(
      nextIds,
      "Reordered featured properties display order",
      t("reorderedToast"),
    );
  };

  const detailProperty = detailPropertyId
    ? propertyById.get(detailPropertyId) ?? null
    : null;
  const detailPosition = detailProperty
    ? (() => {
        const idx = featuredIds.indexOf(detailProperty.id);
        return idx >= 0 ? idx + 1 : null;
      })()
    : null;

  const hasFilters =
    search.trim().length > 0 ||
    featuredFilter !== "all" ||
    typeFilter !== "ALL" ||
    locationFilter !== "ALL";

  const resetFilters = () => {
    setSearch("");
    setFeaturedFilter("all");
    setTypeFilter("ALL");
    setLocationFilter("ALL");
  };

  return (
    <AdminShellSection
      title={t("title")}
      description={t("description")}
      hideBadge={false}
      badgeText={t("localPreviewBadge")}
    >
      <div className="space-y-4">
        <p className="text-xs font-medium text-amber-800">
          {t("localPreviewNotice")}
        </p>

        {feedback ? (
          <p
            role="status"
            className={`text-xs font-semibold ${
              feedback.kind === "success" ? "text-emerald-700" : "text-rose-700"
            }`}
          >
            {feedback.text}
          </p>
        ) : null}

        <FeaturedOrderStrip
          featuredProperties={featuredProperties}
          onReorder={handleReorder}
          onUnfeature={(id) => {
            const p = propertyById.get(id);
            if (p) handleToggleFeature(p);
          }}
          onOpenDetail={setDetailPropertyId}
        />

        <section className="space-y-3 border border-line bg-white p-4">
          <div className="grid gap-2.5 md:grid-cols-[minmax(0,1fr)_auto_auto_auto_auto]">
            <div className="relative">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-body"
              />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t("searchPlaceholder")}
                aria-label={t("searchPlaceholder")}
                className="h-9 rounded-none border-line bg-white pl-8 text-[13px]"
              />
            </div>

            <select
              value={featuredFilter}
              onChange={(e) => setFeaturedFilter(e.target.value as FeaturedFilter)}
              aria-label={t("filterFeaturedLabel")}
              className="h-9 rounded-none border border-line bg-white px-3 text-xs font-medium text-ink"
            >
              <option value="all">{t("filterAll")}</option>
              <option value="featured">{t("filterFeatured")}</option>
              <option value="not_featured">{t("filterNotFeatured")}</option>
            </select>

            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              aria-label={t("filterTypeLabel")}
              className="h-9 rounded-none border border-line bg-white px-3 text-xs font-medium text-ink"
            >
              <option value="ALL">{t("filterAllTypes")}</option>
              {propertyTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>

            <select
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
              aria-label={t("filterLocationLabel")}
              className="h-9 rounded-none border border-line bg-white px-3 text-xs font-medium text-ink"
            >
              <option value="ALL">{t("filterAllLocations")}</option>
              {locations.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>

            {hasFilters ? (
              <Button
                type="button"
                variant="outline"
                onClick={resetFilters}
                className="h-9 rounded-none border-line px-3 text-xs font-semibold text-ink hover:bg-surface"
              >
                {t("resetFilters")}
              </Button>
            ) : null}
          </div>

          <p className="text-xs text-body tabular-nums">
            {t("resultsCount", {
              shown: filteredProperties.length,
              total: properties.length,
            })}
          </p>
        </section>

        {filteredProperties.length === 0 ? (
          <div className="border border-line bg-white px-6 py-12 text-center">
            <p className="text-[13px] font-semibold text-ink">
              {properties.length === 0
                ? t("emptyNoneTitle")
                : t("emptyFilteredTitle")}
            </p>
            <p className="mt-1 text-xs text-body">
              {properties.length === 0
                ? t("emptyNoneDesc")
                : t("emptyFilteredDesc")}
            </p>
            {hasFilters ? (
              <Button
                type="button"
                variant="outline"
                onClick={resetFilters}
                className="mt-4 h-8 rounded-none border-line px-3 text-xs font-semibold"
              >
                {t("resetFilters")}
              </Button>
            ) : null}
          </div>
        ) : (
          <div className="columns-1 gap-5 sm:columns-2 lg:columns-3">
            {filteredProperties.map((property) => {
              const posIdx = featuredIds.indexOf(property.id);
              return (
                <PropertyGalleryCard
                  key={property.id}
                  property={property}
                  featuredPosition={posIdx >= 0 ? posIdx + 1 : null}
                  onToggleFeature={handleToggleFeature}
                  onOpenDetail={setDetailPropertyId}
                />
              );
            })}
          </div>
        )}
      </div>

      <PropertyGalleryDetailModal
        property={detailProperty}
        featuredPosition={detailPosition}
        onClose={() => setDetailPropertyId(null)}
        onToggleFeature={handleToggleFeature}
      />
    </AdminShellSection>
  );
}
