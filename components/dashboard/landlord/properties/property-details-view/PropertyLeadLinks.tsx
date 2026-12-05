import Link from "next/link";
import { useTranslations } from "next-intl";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function PropertyLeadLinks() {
  const t = useTranslations("landlord.properties.details");

  return (
    <div className="space-y-3 border border-line bg-white p-5 shadow-2xs">
      <h3 className="text-xs font-semibold uppercase tracking-wider text-faint">
        {t("tenantLeadsHeading")}
      </h3>
      <div className="flex flex-col gap-2">
        <Link
          href="/landlord/inquiries"
          className={cn(
            buttonVariants({ variant: "outline" }),
            "w-full justify-start rounded-none text-xs",
          )}
        >
          {t("viewInquiries")}
        </Link>
        <Link
          href="/landlord/viewings"
          className={cn(
            buttonVariants({ variant: "outline" }),
            "w-full justify-start rounded-none text-xs",
          )}
        >
          {t("manageViewings")}
        </Link>
      </div>
    </div>
  );
}
