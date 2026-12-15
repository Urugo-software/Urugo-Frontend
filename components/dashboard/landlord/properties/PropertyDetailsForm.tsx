"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useTranslations } from "next-intl";
import SectionError from "@/components/shared/SectionError";
import { buttonVariants } from "@/components/ui/button";
import { useLandlordPropertyDetail } from "@/hooks/query/landlord-properties.hooks";
import { cn } from "@/lib/utils";
import { PropertyForm } from "./property-details-form/PropertyForm";

export function PropertyDetailsForm({ propertyId }: { propertyId?: string }) {
  const t = useTranslations("landlord.properties.form");
  const isEditing = Boolean(propertyId);
  const detailQuery = useLandlordPropertyDetail(propertyId ?? "", isEditing);
  const property = isEditing ? detailQuery.data : undefined;
  const isLoading = isEditing && detailQuery.isPending;
  const isError = isEditing && detailQuery.isError;
  const missing = isEditing && !detailQuery.isPending && !detailQuery.isError && !property;

  return (
    <main className="min-h-0 flex-1 overflow-y-auto bg-surface/30">
      <div className="mx-auto w-full max-w-5xl space-y-5 p-4 pb-16 sm:p-8 md:p-10">
        <div className="space-y-2">
          <Link
            href={
              property
                ? `/landlord/properties/${encodeURIComponent(property.id)}`
                : "/landlord/properties"
            }
            className="inline-flex items-center gap-1.5 text-sm font-medium text-body hover:text-ink hover:underline"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            <span>
              {property
                ? t("backToProperty", { name: property.name })
                : t("backToProperties")}
            </span>
          </Link>
          <h2 className="text-2xl font-bold tracking-tight text-ink">
            {missing
              ? t("unavailableTitle")
              : property
                ? t("editTitle")
                : t("addTitle")}
          </h2>
        </div>

        {isError ? (
          <SectionError
            message={t("loadError")}
            onRetry={() => void detailQuery.refetch()}
          />
        ) : missing ? (
          <Link
            href="/landlord/properties"
            className={cn(
              buttonVariants({ variant: "outline" }),
              "rounded-none",
            )}
          >
            {t("backToPropertiesBtn")}
          </Link>
        ) : isLoading ? (
          <p role="status" className="text-sm text-body">
            {t("loadingProperty")}
          </p>
        ) : (
          <PropertyForm key={propertyId ?? "new"} property={property} />
        )}
      </div>
    </main>
  );
}
