import { useTranslations } from "next-intl";
import { DashboardSearchInput } from "@/components/shared/DashboardSearchInput";
import { cn } from "@/lib/utils";

const CATEGORIES = [
  { value: "All", key: "all" },
  { value: "Lease Agreement", key: "leaseAgreement" },
  { value: "Payment Receipt", key: "paymentReceipt" },
] as const;

export type DocumentCategory = (typeof CATEGORIES)[number]["value"];

interface RenterDocumentFiltersProps {
  category: DocumentCategory;
  onCategoryChange: (category: DocumentCategory) => void;
  onSearchChange: (search: string) => void;
  search: string;
}

export function RenterDocumentFilters({
  category,
  onCategoryChange,
  onSearchChange,
  search,
}: RenterDocumentFiltersProps) {
  const t = useTranslations("renter.documents");

  return (
    <section className="space-y-4">
      <DashboardSearchInput
        value={search}
        onChange={onSearchChange}
        placeholder={t("searchPlaceholder")}
        label={t("searchLabel")}
        className="max-w-md"
      />
      <div
        role="tablist"
        aria-label={t("categoriesAria")}
        className="flex items-center gap-6 overflow-x-auto border-b border-line"
      >
        {CATEGORIES.map((tab) => (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={category === tab.value}
            onClick={() => onCategoryChange(tab.value)}
            className={cn(
              "-mb-px cursor-pointer whitespace-nowrap border-b-2 pb-3 pt-1 text-sm transition-colors",
              category === tab.value
                ? "border-ink font-semibold text-ink"
                : "border-transparent font-medium text-body hover:text-ink",
            )}
          >
            {t(`categories.${tab.key}`)}
          </button>
        ))}
      </div>
    </section>
  );
}
