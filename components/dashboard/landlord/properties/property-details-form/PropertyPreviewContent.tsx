import Image from "next/image";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import {
  COST_EXPENSE_KEYS,
  type CostExpenseKey,
  type CustomCostResponsibilityValue,
} from "@/types/properties";
import { amenityCanonicalKey } from "@/utils/property-amenities";
import { AMENITY_OPTIONS } from "./constants";
import { PropertyPreviewSidebar } from "./PropertyPreviewSidebar";
import type { PropertyPreviewValues } from "./types";

const EXPENSE_KEYS: Record<CostExpenseKey, string> = {
  water: "water", electricity: "electricity", wifi: "wifi", security: "security",
  garbage_collection: "garbageCollection", parking: "parking", compound_maintenance: "compoundMaintenance",
};
const RESP_KEYS: Record<Exclude<CustomCostResponsibilityValue, "NOT_SPECIFIED">, string> = {
  INCLUDED_IN_RENT: "includedInRent", PAID_SEPARATELY: "paidSeparately", COVERED_BY_LANDLORD: "coveredByLandlord",
};

export function PropertyPreviewContent({ values, isMultiUnit }: { values: PropertyPreviewValues; isMultiUnit: boolean }) {
  const t = useTranslations("landlord.properties.form");
  const tAmenities = useTranslations("landlord.properties.amenities");
  const tCosts = useTranslations("landlord.properties.costResponsibilities");
  const localizeAmenity = (raw: string) => {
    const key = amenityCanonicalKey(raw);
    const match = AMENITY_OPTIONS.find((opt) => amenityCanonicalKey(opt.value) === key);
    return match ? tAmenities(match.key) : raw;
  };
  const labelResp = (value: CustomCostResponsibilityValue) =>
    value === "NOT_SPECIFIED" ? tCosts("notSpecified") : tCosts(`values.${RESP_KEYS[value]}`);
  const costs = values.costResponsibilities ?? {};
  const previewCosts = [
    ...COST_EXPENSE_KEYS.filter((k) => costs[k] !== undefined).map((k) => ({ name: tCosts(`expenses.${EXPENSE_KEYS[k]}`), resp: labelResp(costs[k]!) })),
    ...(costs.custom ?? [])
      .filter((item): item is { name: string; responsibility: CustomCostResponsibilityValue } => Boolean(item.name && item.responsibility))
      .map((item) => ({ name: item.name, resp: labelResp(item.responsibility) })),
  ];

  return (
    <article className="mx-auto max-w-6xl space-y-7">
      <div className="grid gap-2 sm:h-[420px] sm:grid-cols-[2fr_1fr] sm:grid-rows-2">
        {(values.gallery ?? []).slice(0, 5).map((photo, index) => (
          <div key={`${photo.url}-${index}`} className={cn("relative min-h-44 overflow-hidden bg-surface", index === 0 && "sm:row-span-2")}>
            <Image src={photo.url || "/assets/home/im1.webp"} alt={values.name || t("livePreview")} fill unoptimized sizes="(max-width: 640px) 100vw, 50vw" className="object-cover" />
          </div>
        ))}
        {(!values.gallery || values.gallery.length === 0) && (
          <div className="flex min-h-64 items-center justify-center bg-surface text-sm text-faint sm:row-span-2">{t("previewPhotosPlaceholder")}</div>
        )}
      </div>
      <div className="grid gap-8 md:grid-cols-[1.6fr_1fr]">
        <div className="space-y-6">
          <div>
            <p className="text-sm text-body">{[values.sector, values.district, values.city].filter(Boolean).join(", ") || t("previewLocation")}</p>
            <h2 className="mt-2 text-2xl font-extrabold text-ink sm:text-3xl">{values.name?.trim() || t("propertyNamePlaceholder")}</h2>
            <p className="mt-3 text-sm text-body">{Number(values.bedrooms) || 0} {t("previewBedrooms")} · {Number(values.bathrooms) || 0} {t("previewBathrooms")}</p>
          </div>
          {values.description?.trim() && (
            <section className="border-t border-line pt-5">
              <h3 className="mb-2 font-bold text-ink">{t("descriptionLabel")}</h3>
              <p className="whitespace-pre-wrap text-sm leading-6 text-body">{values.description}</p>
            </section>
          )}
          {(values.highlights?.length ?? 0) > 0 && (
            <section className="border-t border-line pt-5">
              <h3 className="mb-3 font-bold text-ink">{t("highlightsLabel")}</h3>
              <ul className="grid gap-2 sm:grid-cols-2">
                {(values.highlights ?? []).filter(Boolean).map((item, index) => (
                  <li key={`${index}-${item}`} className="border border-line px-3 py-2 text-sm text-body">{item}</li>
                ))}
              </ul>
            </section>
          )}
          {(values.amenities?.length ?? 0) > 0 && (
            <section className="border-t border-line pt-5">
              <h3 className="mb-3 font-bold text-ink">{t("amenitiesLegend")}</h3>
              <div className="flex flex-wrap gap-2">
                {(values.amenities ?? []).map((item) => (
                  <span key={item} className="border border-line px-3 py-2 text-sm text-body">{localizeAmenity(item)}</span>
                ))}
              </div>
            </section>
          )}
          {previewCosts.length > 0 && (
            <section className="border-t border-line pt-5">
              <h3 className="mb-3 font-bold text-ink">{tCosts("legend")}</h3>
              <div className="divide-y divide-line border border-line bg-white">
                {previewCosts.map((row) => (
                  <div key={row.name} className="flex items-center justify-between gap-3 px-3 py-2 text-sm">
                    <span className="text-body">{row.name}</span>
                    <span className="font-medium text-ink">{row.resp}</span>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
        <PropertyPreviewSidebar values={values} isMultiUnit={isMultiUnit} />
      </div>
    </article>
  );
}
