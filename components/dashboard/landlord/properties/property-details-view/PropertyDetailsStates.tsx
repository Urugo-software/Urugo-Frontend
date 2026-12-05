import Link from "next/link";
import { Building2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { EmptyStateBox } from "@/components/shared/EmptyStateBox";
import SectionLoading from "@/components/shared/SectionLoading";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function PropertyDetailsLoading() {
  const t = useTranslations("landlord.properties.details");
  return (
    <main className="min-h-0 flex-1 overflow-y-auto bg-surface/30 p-4 sm:p-8 md:p-10">
      <SectionLoading message={t("loadingProperty")} />
    </main>
  );
}

export function PropertyDetailsError({ onRetry }: { onRetry: () => void }) {
  const tPages = useTranslations("landlord.pages");
  const tCommon = useTranslations("common.states");
  return (
    <main className="min-h-0 flex-1 space-y-4 overflow-y-auto bg-surface/30 p-4 sm:p-8 md:p-10">
      <p role="alert" className="text-sm text-body">
        {tCommon("errorDefault")}
      </p>
      <Button type="button" variant="outline" onClick={onRetry}>
        {tPages("error.tryAgain")}
      </Button>
    </main>
  );
}

export function PropertyDetailsNotFound() {
  const t = useTranslations("landlord.properties.details");
  return (
    <main className="min-h-0 flex-1 space-y-6 overflow-y-auto bg-surface/30 p-4 pb-16 sm:p-8 md:p-10">
      <EmptyStateBox
        icon={Building2}
        title={t("notFoundTitle")}
        description={t("notFoundDesc")}
        action={
          <Link
            href="/landlord/properties"
            className={cn(
              buttonVariants({ variant: "outline" }),
              "rounded-none",
            )}
          >
            {t("backToProperties")}
          </Link>
        }
      />
    </main>
  );
}
