import Link from "next/link";
import { useTranslations } from "next-intl";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { LandlordPropertyItem } from "@/types/landlord";

interface PropertyFormActionsProps {
  property?: LandlordPropertyItem;
  isSubmitting: boolean;
  isUploading: boolean;
}

export function PropertyFormActions({
  property,
  isSubmitting,
  isUploading,
}: PropertyFormActionsProps) {
  const t = useTranslations("landlord.properties.form");

  return (
    <div className="flex flex-wrap items-center justify-end gap-2 border-t border-line pt-5">
      <Link
        href={
          property
            ? `/landlord/properties/${encodeURIComponent(property.id)}`
            : "/landlord/properties"
        }
        className={cn(
          buttonVariants({ variant: "outline" }),
          "rounded-none",
        )}
      >
        {t("cancel")}
      </Link>
      <Button
        type="submit"
        disabled={isSubmitting || isUploading}
        className="cursor-pointer rounded-none"
      >
        {isSubmitting || isUploading
          ? t("saving")
          : property
            ? t("saveChanges")
            : t("saveProperty")}
      </Button>
    </div>
  );
}
