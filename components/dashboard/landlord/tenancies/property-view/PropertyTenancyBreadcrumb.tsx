import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { useTranslations } from "next-intl";

interface PropertyTenancyBreadcrumbProps {
  currentLabel: string;
}

export function PropertyTenancyBreadcrumb({
  currentLabel,
}: PropertyTenancyBreadcrumbProps) {
  const t = useTranslations("landlord.tenancies.propertyView");

  return (
    <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-sm text-body">
      <Link href="/landlord/properties" className="font-medium hover:text-brand hover:underline">
        {t("myProperties")}
      </Link>
      <ChevronRight aria-hidden="true" className="size-3.5 text-faint" />
      <Link href="/landlord/tenancies" className="font-medium hover:text-brand hover:underline">
        {t("allTenancies")}
      </Link>
      <ChevronRight aria-hidden="true" className="size-3.5 text-faint" />
      <span className="truncate font-semibold text-ink">{currentLabel}</span>
    </nav>
  );
}
