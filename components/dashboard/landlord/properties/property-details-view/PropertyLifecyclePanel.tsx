import {
  Archive,
  Building2,
  CheckCircle2,
  PauseCircle,
  Trash2,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import type { LandlordPropertyItem, ListingStatus } from "@/types/landlord";

interface PropertyLifecyclePanelProps {
  property: LandlordPropertyItem;
  listingStatus: ListingStatus;
  isPending: boolean;
  onSetStatus: (status: ListingStatus, message: string) => void;
  onDelete: () => void;
}

export function PropertyLifecyclePanel({
  property,
  listingStatus,
  isPending,
  onSetStatus,
  onDelete,
}: PropertyLifecyclePanelProps) {
  const t = useTranslations("landlord.properties.details");

  return (
    <div className="space-y-4 border border-line bg-white p-5 shadow-2xs">
      {!(property.hasUnits && property.unitListingMode === "DIFFERENT") && (
        <>
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-faint">
              {t("visibilityHeading")}
            </h3>
            <p className="mt-1 text-xs text-body">{t("visibilityDesc")}</p>
          </div>

          <div className="flex flex-col gap-2">
            {listingStatus !== "Published" && (
              <Button
                type="button"
                onClick={() => onSetStatus("Published", t("toastPublished"))}
                disabled={isPending}
                className="w-full cursor-pointer justify-start rounded-none text-xs"
              >
                <CheckCircle2 aria-hidden="true" className="size-4" />
                <span>{t("publishBtn")}</span>
              </Button>
            )}

            {listingStatus === "Published" && (
              <Button
                type="button"
                variant="outline"
                onClick={() => onSetStatus("Paused", t("toastPaused"))}
                disabled={isPending}
                className="w-full cursor-pointer justify-start rounded-none text-xs"
              >
                <PauseCircle aria-hidden="true" className="size-4" />
                <span>{t("pauseBtn")}</span>
              </Button>
            )}

            {property.mode === "STANDALONE" && listingStatus !== "Rented" && (
              <Button
                type="button"
                variant="outline"
                onClick={() => onSetStatus("Rented", t("toastRented"))}
                disabled={isPending}
                className="w-full cursor-pointer justify-start rounded-none text-xs"
              >
                <Building2 aria-hidden="true" className="size-4" />
                <span>{t("markRentedBtn")}</span>
              </Button>
            )}

            {listingStatus !== "Archived" && (
              <Button
                type="button"
                variant="outline"
                onClick={() => onSetStatus("Archived", t("toastArchived"))}
                disabled={isPending}
                className="w-full cursor-pointer justify-start rounded-none text-xs"
              >
                <Archive aria-hidden="true" className="size-4" />
                <span>{t("archiveBtn")}</span>
              </Button>
            )}
          </div>
        </>
      )}

      <div className="border-t border-line pt-4">
        <Button
          type="button"
          variant="destructive"
          onClick={onDelete}
          disabled={isPending}
          className="w-full cursor-pointer justify-start rounded-none text-xs"
        >
          <Trash2 aria-hidden="true" className="size-4" />
          <span>{t("deletePropertyBtn")}</span>
        </Button>
      </div>
    </div>
  );
}
