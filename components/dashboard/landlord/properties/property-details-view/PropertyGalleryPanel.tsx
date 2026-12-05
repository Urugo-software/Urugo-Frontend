import Image from "next/image";
import { Building2 } from "lucide-react";
import { useTranslations } from "next-intl";

interface PropertyGalleryPanelProps {
  propertyName: string;
  gallery: string[];
  activeCover?: string;
  onSelect: (url: string) => void;
}

export function PropertyGalleryPanel({
  propertyName,
  gallery,
  activeCover,
  onSelect,
}: PropertyGalleryPanelProps) {
  const t = useTranslations("landlord.properties.details");

  return (
    <>
      <div className="relative flex h-64 w-full items-center justify-center bg-surface sm:h-80">
        {activeCover ? (
          <Image
            src={activeCover}
            alt={propertyName}
            fill
            unoptimized={!activeCover.startsWith("/")}
            sizes="(min-width: 1280px) 66vw, 100vw"
            className="object-cover"
          />
        ) : (
          <Building2
            aria-hidden="true"
            className="size-12 text-faint"
            strokeWidth={1.4}
          />
        )}
      </div>

      {gallery.length > 1 && (
        <div className="flex gap-2 overflow-x-auto border-t border-line bg-surface/50 p-3">
          {gallery.map((image, index) => (
            <button
              key={`${image}-${index}`}
              type="button"
              onClick={() => onSelect(image)}
              aria-label={t("viewPhotoAria", { index: index + 1 })}
              className={`relative h-14 w-20 shrink-0 cursor-pointer overflow-hidden border-2 ${
                activeCover === image
                  ? "border-brand-blue"
                  : "border-transparent opacity-75 hover:opacity-100"
              }`}
            >
              <Image
                src={image}
                alt=""
                fill
                unoptimized={!image.startsWith("/")}
                sizes="80px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </>
  );
}
