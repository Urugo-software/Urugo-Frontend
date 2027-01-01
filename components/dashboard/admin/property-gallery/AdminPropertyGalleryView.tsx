"use client";

import { useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import toast from "react-hot-toast";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  useAdminFeaturedGallery,
  useAdminPropertyGallery,
  useReorderFeaturedProperties,
  useSetPropertyFeatured,
} from "@/hooks/query/useAdminPropertyGallery";
import { useAuthSession } from "@/hooks/query/useAuthSession";
import type {
  ApiGalleryProperty,
  GalleryFeaturedFilter,
} from "@/lib/api/admin-property-gallery.api";
import { hasSessionPermission } from "@/utils/admin-permissions";
import { AdminQueryState } from "../shared/AdminQueryState";
import { AdminShellSection } from "../shared/AdminShellSection";
import { FeaturedOrderStrip } from "./FeaturedOrderStrip";
import {
  GALLERY_DISTRICTS,
  formatDistrictLabel,
  isExactFeaturedIdSet,
  reorderIds,
  validateGalleryReason,
} from "./gallery-helpers";
import { PropertyGalleryCard } from "./PropertyGalleryCard";
import { PropertyGalleryDetailModal } from "./PropertyGalleryDetailModal";

const PAGE_LIMIT = 24;

function extractErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message.trim()) {
    return error.message;
  }
  return fallback;
}

export function AdminPropertyGalleryView() {
  const t = useTranslations("admin.propertyGallery");
  const tCommon = useTranslations("admin.common");

  const session = useAuthSession();
  const canView = hasSessionPermission(session.data, "properties.view");
  const canReview = hasSessionPermission(session.data, "properties.review");

  const [search, setSearch] = useState("");
  const [featuredFilter, setFeaturedFilter] =
    useState<GalleryFeaturedFilter>("all");
  const [districtFilter, setDistrictFilter] = useState("");
  const [page, setPage] = useState(1);
  const [auditReason, setAuditReason] = useState("");
  const [detailProperty, setDetailProperty] =
    useState<ApiGalleryProperty | null>(null);
  const [feedback, setFeedback] = useState<{
    kind: "success" | "error";
    text: string;
  } | null>(null);

  const reasonInputRef = useRef<HTMLInputElement>(null);

  const galleryQuery = useAdminPropertyGallery(
    {
      search: search.trim() || undefined,
      featured: featuredFilter,
      district: districtFilter || undefined,
      page,
      limit: PAGE_LIMIT,
    },
    canView,
  );
  const featuredQuery = useAdminFeaturedGallery(canView);

  const setFeaturedMutation = useSetPropertyFeatured();
  const reorderMutation = useReorderFeaturedProperties();

  const properties = galleryQuery.data?.items ?? [];
  const pagination = galleryQuery.data?.pagination ?? {
    page: 1,
    limit: PAGE_LIMIT,
    total: 0,
    totalPages: 1,
  };

  const featuredProperties = useMemo(
    () => featuredQuery.data?.items ?? [],
    [featuredQuery.data?.items],
  );
  const totalFeatured = featuredQuery.data?.pagination.total ?? 0;

  const featuredPositionById = useMemo(() => {
    const map = new Map<string, number>();
    featuredProperties.forEach((p, idx) => {
      map.set(p.id, p.featuredOrder ?? idx + 1);
    });
    return map;
  }, [featuredProperties]);

  const isBusy = setFeaturedMutation.isPending || reorderMutation.isPending;

  const requireAuditReason = (): string | null => {
    if (!validateGalleryReason(auditReason)) {
      const msg = t("reasonRequired");
      setFeedback({ kind: "error", text: msg });
      toast.error(msg);
      reasonInputRef.current?.focus();
      return null;
    }
    return auditReason.trim();
  };

  const handleToggleFeature = async (property: ApiGalleryProperty) => {
    if (!canReview) return;
    const isCurrentlyFeatured =
      property.isFeatured || featuredPositionById.has(property.id);

    if (!isCurrentlyFeatured && !property.eligibleToFeature) {
      const msg = t("ineligibleReason");
      setFeedback({ kind: "error", text: msg });
      toast.error(msg);
      return;
    }

    const reason = requireAuditReason();
    if (!reason) return;

    setFeedback(null);
    try {
      await setFeaturedMutation.mutateAsync({
        propertyId: property.id,
        payload: {
          isFeatured: !isCurrentlyFeatured,
          reason,
        },
      });
      const msg = isCurrentlyFeatured
        ? t("unfeaturedToast", { title: property.title })
        : t("featuredToast", { title: property.title });
      setFeedback({ kind: "success", text: msg });
      toast.success(msg);
      setDetailProperty((prev) =>
        prev && prev.id === property.id
          ? {
              ...prev,
              isFeatured: !isCurrentlyFeatured,
              featuredOrder: isCurrentlyFeatured ? null : prev.featuredOrder,
            }
          : prev,
      );
    } catch (error) {
      const msg = extractErrorMessage(error, tCommon("actionFailed"));
      setFeedback({ kind: "error", text: msg });
      toast.error(msg);
    }
  };

  const handleReorder = async (fromIndex: number, toIndex: number) => {
    if (!canReview) return;
    const currentIds = featuredProperties.map((p) => p.id);
    if (totalFeatured !== currentIds.length) {
      const msg = t("featuredLimitWarning", {
        loaded: currentIds.length,
        total: totalFeatured,
      });
      setFeedback({ kind: "error", text: msg });
      toast.error(msg);
      return;
    }

    const nextIds = reorderIds(currentIds, fromIndex, toIndex);
    if (nextIds === currentIds) return;
    if (!isExactFeaturedIdSet(nextIds, currentIds)) return;

    const reason = requireAuditReason();
    if (!reason) return;

    setFeedback(null);
    try {
      await reorderMutation.mutateAsync({
        propertyIds: nextIds,
        reason,
      });
      const msg = t("reorderedToast");
      setFeedback({ kind: "success", text: msg });
      toast.success(msg);
    } catch (error) {
      const msg = extractErrorMessage(error, tCommon("actionFailed"));
      setFeedback({ kind: "error", text: msg });
      toast.error(msg);
    }
  };

  const hasFilters =
    search.trim().length > 0 ||
    featuredFilter !== "all" ||
    districtFilter.length > 0;

  const resetFilters = () => {
    setSearch("");
    setFeaturedFilter("all");
    setDistrictFilter("");
    setPage(1);
  };

  const isLoading =
    session.isLoading ||
    (canView &&
      ((galleryQuery.isLoading && !galleryQuery.data) ||
        (featuredQuery.isLoading && !featuredQuery.data)));
  const isError = canView && (galleryQuery.isError || featuredQuery.isError);

  if (!session.isLoading && !canView) {
    return (
      <AdminShellSection title={t("title")} description={t("description")}>
        <div className="border border-line bg-white p-6 text-xs text-body">
          {t("noViewPermission")}
        </div>
      </AdminShellSection>
    );
  }

  return (
    <AdminShellSection title={t("title")} description={t("description")}>
      {isLoading || isError ? (
        <AdminQueryState
          isLoading={isLoading}
          isError={isError}
          loadingLabel={t("loading")}
          onRetry={() => {
            void galleryQuery.refetch();
            void featuredQuery.refetch();
          }}
        />
      ) : (
        <div className="space-y-4">
          {!canReview ? (
            <p className="border border-line bg-surface/40 px-4 py-2.5 text-xs text-body">
              {t("readOnlyNotice")}
            </p>
          ) : null}

          {canReview ? (
            <section className="space-y-2 border border-line bg-white p-4">
              <label
                htmlFor="gallery-audit-reason"
                className="block text-xs font-semibold text-ink"
              >
                {t("auditReasonLabel")} *
              </label>
              <Input
                ref={reasonInputRef}
                id="gallery-audit-reason"
                value={auditReason}
                onChange={(e) => setAuditReason(e.target.value)}
                placeholder={t("auditReasonPlaceholder")}
                className="h-9 rounded-none border-line bg-white text-[13px]"
              />
              <p className="text-[11px] text-body">{t("auditReasonHint")}</p>
            </section>
          ) : null}

          {feedback ? (
            <p
              role={feedback.kind === "error" ? "alert" : "status"}
              className={`text-xs font-semibold ${
                feedback.kind === "success"
                  ? "text-emerald-700"
                  : "text-rose-700"
              }`}
            >
              {feedback.text}
            </p>
          ) : null}

          <FeaturedOrderStrip
            featuredProperties={featuredProperties}
            canReview={canReview}
            isBusy={isBusy}
            totalFeatured={totalFeatured}
            onReorder={handleReorder}
            onUnfeature={handleToggleFeature}
            onOpenDetail={setDetailProperty}
          />

          <section className="space-y-3 border border-line bg-white p-4">
            <div className="grid gap-2.5 md:grid-cols-[minmax(0,1fr)_auto_auto_auto]">
              <div className="relative">
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-body"
                />
                <Input
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  placeholder={t("searchPlaceholder")}
                  aria-label={t("searchPlaceholder")}
                  className="h-9 rounded-none border-line bg-white pl-8 text-[13px]"
                />
              </div>

              <select
                value={featuredFilter}
                onChange={(e) => {
                  setFeaturedFilter(e.target.value as GalleryFeaturedFilter);
                  setPage(1);
                }}
                aria-label={t("filterFeaturedLabel")}
                className="h-9 rounded-none border border-line bg-white px-3 text-xs font-medium text-ink"
              >
                <option value="all">{t("filterAll")}</option>
                <option value="featured">{t("filterFeatured")}</option>
                <option value="not_featured">{t("filterNotFeatured")}</option>
              </select>

              <select
                value={districtFilter}
                onChange={(e) => {
                  setDistrictFilter(e.target.value);
                  setPage(1);
                }}
                aria-label={t("filterLocationLabel")}
                className="h-9 rounded-none border border-line bg-white px-3 text-xs font-medium text-ink"
              >
                <option value="">{t("filterAllLocations")}</option>
                {GALLERY_DISTRICTS.map((district) => (
                  <option key={district} value={district}>
                    {formatDistrictLabel(district)}
                  </option>
                ))}
              </select>

              {hasFilters ? (
                <Button
                  type="button"
                  variant="outline"
                  onClick={resetFilters}
                  className="h-9 rounded-none border-line bg-white px-3 text-xs font-semibold text-ink hover:bg-surface"
                >
                  {t("resetFilters")}
                </Button>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs tabular-nums text-body">
                {t("resultsCount", {
                  shown: properties.length,
                  total: pagination.total,
                })}
              </p>
              {pagination.totalPages > 1 ? (
                <div className="flex items-center gap-2 text-xs">
                  <Button
                    type="button"
                    variant="outline"
                    disabled={page <= 1 || galleryQuery.isFetching}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="h-8 rounded-none border-line bg-white px-2.5 text-xs font-semibold text-ink hover:bg-surface disabled:opacity-40"
                  >
                    <ChevronLeft aria-hidden="true" className="mr-1 size-3.5" />
                    {t("previousPage")}
                  </Button>
                  <span className="tabular-nums text-body">
                    {t("pageIndicator", {
                      page: pagination.page,
                      totalPages: pagination.totalPages,
                    })}
                  </span>
                  <Button
                    type="button"
                    variant="outline"
                    disabled={
                      page >= pagination.totalPages || galleryQuery.isFetching
                    }
                    onClick={() =>
                      setPage((p) => Math.min(pagination.totalPages, p + 1))
                    }
                    className="h-8 rounded-none border-line bg-white px-2.5 text-xs font-semibold text-ink hover:bg-surface disabled:opacity-40"
                  >
                    {t("nextPage")}
                    <ChevronRight aria-hidden="true" className="ml-1 size-3.5" />
                  </Button>
                </div>
              ) : null}
            </div>
          </section>

          {properties.length === 0 ? (
            <div className="border border-line bg-white px-6 py-12 text-center">
              <p className="text-[13px] font-semibold text-ink">
                {hasFilters ? t("emptyFilteredTitle") : t("emptyNoneTitle")}
              </p>
              <p className="mt-1 text-xs text-body">
                {hasFilters ? t("emptyFilteredDesc") : t("emptyNoneDesc")}
              </p>
              {hasFilters ? (
                <Button
                  type="button"
                  variant="outline"
                  onClick={resetFilters}
                  className="mt-4 h-8 rounded-none border-line bg-white px-3 text-xs font-semibold text-ink hover:bg-surface"
                >
                  {t("resetFilters")}
                </Button>
              ) : null}
            </div>
          ) : (
            <div className="columns-1 gap-5 sm:columns-2 lg:columns-3">
              {properties.map((property) => (
                <PropertyGalleryCard
                  key={property.id}
                  property={property}
                  featuredPosition={
                    featuredPositionById.get(property.id) ??
                    property.featuredOrder
                  }
                  canReview={canReview}
                  isBusy={isBusy}
                  onToggleFeature={handleToggleFeature}
                  onOpenDetail={setDetailProperty}
                />
              ))}
            </div>
          )}
        </div>
      )}

      <PropertyGalleryDetailModal
        property={detailProperty}
        featuredPosition={
          detailProperty
            ? (featuredPositionById.get(detailProperty.id) ??
              detailProperty.featuredOrder)
            : null
        }
        canReview={canReview}
        isBusy={isBusy}
        onClose={() => setDetailProperty(null)}
        onToggleFeature={handleToggleFeature}
      />
    </AdminShellSection>
  );
}
