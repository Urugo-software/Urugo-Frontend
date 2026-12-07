import Image from "next/image";
import { useTranslations } from "next-intl";
import { UnitPreviewSidebar } from "./UnitPreviewSidebar";
import type { UnitFormState, UnitPanelParent } from "./types";

export function UnitPreviewContent({
  form,
  parent,
}: {
  form: UnitFormState;
  parent: UnitPanelParent;
}) {
  const tUnits = useTranslations("landlord.properties.units");

  return (
    <article className="mx-auto max-w-6xl space-y-7">
      <div className="grid gap-2 sm:h-[420px] sm:grid-cols-[2fr_1fr] sm:grid-rows-2">
        {form.photos.slice(0, 5).map((photo, index) => (
          <div
            key={`${photo.id ?? photo.url}-${index}`}
            className={`relative min-h-44 overflow-hidden bg-surface ${
              index === 0 ? "sm:row-span-2" : ""
            }`}
          >
            <Image
              src={photo.url || "/assets/home/im1.webp"}
              alt={form.displayName || tUnits("previewHeading")}
              fill
              unoptimized
              sizes="(max-width: 640px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
        ))}
        {form.photos.length === 0 && (
          <div className="flex min-h-64 items-center justify-center bg-surface text-sm text-faint sm:row-span-2">
            {tUnits("previewPhotosPlaceholder")}
          </div>
        )}
      </div>
      <div className="grid gap-8 md:grid-cols-[1.6fr_1fr]">
        <div className="space-y-6">
          <div>
            <p className="text-sm text-body">
              {[parent.address, parent.district, parent.city]
                .filter(Boolean)
                .join(", ")}
            </p>
            <h2 className="mt-2 text-2xl font-extrabold text-ink sm:text-3xl">
              {form.displayName.trim() || form.unitType.trim() || parent.title}
            </h2>
            <p className="mt-3 text-sm text-body">
              {form.unitType || tUnits("previewUnitType")} ·{" "}
              {Number(form.bedrooms) || 0} {tUnits("previewBedrooms")} ·{" "}
              {Number(form.bathrooms) || 0} {tUnits("previewBathrooms")}
              {form.floor ? ` · ${tUnits("previewFloor")} ${form.floor}` : ""}
            </p>
          </div>
          {form.description.trim() && (
            <section className="border-t border-line pt-5">
              <h3 className="mb-2 font-bold text-ink">
                {tUnits("previewDescription")}
              </h3>
              <p className="whitespace-pre-wrap text-sm leading-6 text-body">
                {form.description}
              </p>
            </section>
          )}
          {form.highlights.filter(Boolean).length > 0 && (
            <section className="border-t border-line pt-5">
              <h3 className="mb-3 font-bold text-ink">
                {tUnits("previewHighlights")}
              </h3>
              <ul className="grid gap-2 sm:grid-cols-2">
                {form.highlights.filter(Boolean).map((highlight, index) => (
                  <li
                    key={`${index}-${highlight}`}
                    className="border border-line px-3 py-2 text-sm text-body"
                  >
                    {highlight}
                  </li>
                ))}
              </ul>
            </section>
          )}
          {form.amenities.length > 0 && (
            <section className="border-t border-line pt-5">
              <h3 className="mb-3 font-bold text-ink">
                {tUnits("previewAmenities")}
              </h3>
              <div className="flex flex-wrap gap-2">
                {form.amenities.map((amenity) => (
                  <span
                    key={amenity}
                    className="border border-line px-3 py-2 text-sm text-body"
                  >
                    {amenity}
                  </span>
                ))}
              </div>
            </section>
          )}
        </div>
        <UnitPreviewSidebar form={form} />
      </div>
    </article>
  );
}
