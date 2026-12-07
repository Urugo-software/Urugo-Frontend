import Image from "next/image";
import { Ellipsis, ImagePlus, Replace, Star, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRef } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  isPreviewUrl,
  type PropertyGalleryItem,
} from "@/utils/property-gallery";
const IMAGE_ACCEPT =
  "image/jpeg,image/jpg,image/png,image/webp,image/gif,.jpg,.jpeg,.png,.webp,.gif";

interface GalleryPhotoCardProps {
  item: PropertyGalleryItem;
  index: number;
  isCover: boolean;
  disabled: boolean;
  canAdd: boolean;
  onAdd: () => void;
  onReplace: (files: FileList | null) => void;
  onSetCover: () => void;
  onRemove: () => void;
}

export function GalleryPhotoCard({
  item,
  index,
  isCover,
  disabled,
  canAdd,
  onAdd,
  onReplace,
  onSetCover,
  onRemove,
}: GalleryPhotoCardProps) {
  const t = useTranslations("landlord.properties.gallery");
  const replaceInputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="group relative min-w-0 overflow-hidden border border-line bg-surface">
      <div className="relative h-28 w-full overflow-hidden">
        <Image
          src={item.url}
          alt={t("photoAlt", { index: index + 1 })}
          fill
          unoptimized={isPreviewUrl(item.url) || !item.url.startsWith("/")}
          sizes="(min-width: 640px) 33vw, (min-width: 420px) 50vw, 100vw"
          className="object-cover"
        />
      </div>
      <div className="flex items-center justify-between gap-1 border-t border-line bg-white px-2 py-1.5">
        {isCover ? (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-blue">
            <Star aria-hidden="true" className="size-3 fill-current" />
            {t("coverBadge")}
          </span>
        ) : (
          <span />
        )}
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                disabled={disabled}
                aria-label={t("photoActionsAria", { index: index + 1 })}
                className="cursor-pointer text-faint hover:text-ink"
              >
                <Ellipsis aria-hidden="true" className="size-4" />
              </Button>
            }
          />
          <DropdownMenuContent align="end" className="min-w-44">
            <DropdownMenuItem onClick={() => replaceInputRef.current?.click()}>
              <Replace aria-hidden="true" />
              {t("replacePhoto")}
            </DropdownMenuItem>
            <DropdownMenuItem disabled={!canAdd} onClick={onAdd}>
              <ImagePlus aria-hidden="true" />
              {t("addPhotos")}
            </DropdownMenuItem>
            {!isCover && (
              <DropdownMenuItem onClick={onSetCover}>
                <Star aria-hidden="true" />
                {t("setCover")}
              </DropdownMenuItem>
            )}
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" onClick={onRemove}>
              <Trash2 aria-hidden="true" />
              {t("removePhotoMenu", { index: index + 1 })}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <input
          ref={replaceInputRef}
          type="file"
          accept={IMAGE_ACCEPT}
          disabled={disabled}
          className="sr-only"
          tabIndex={-1}
          aria-hidden="true"
          onChange={(event) => {
            onReplace(event.target.files);
            event.target.value = "";
          }}
        />
      </div>
    </div>
  );
}
