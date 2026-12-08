import Link from "next/link";
import { Plus } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export async function TenanciesPortfolioHeader() {
  const t = await getTranslations("landlord.tenancies.portfolio");

  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          {t("title")}
        </h2>
        <p className="mt-1 text-sm text-body">{t("subtitle")}</p>
      </div>
      <Link
        href="/landlord/renters/add"
        className={cn(
          buttonVariants({ variant: "default" }),
          "h-10 rounded-none text-xs font-semibold",
        )}
      >
        <Plus aria-hidden="true" className="size-4" />
        <span>{t("newTenancyBtn")}</span>
      </Link>
    </div>
  );
}
