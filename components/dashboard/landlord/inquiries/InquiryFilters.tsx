import { useTranslations } from "next-intl";
import { DashboardSearchInput } from "@/components/shared/DashboardSearchInput";
import type { InquiryStatus } from "@/types/landlord";

const TABS: Array<"All" | InquiryStatus> = [
  "All",
  "New",
  "Replied",
  "Archived",
];

interface InquiryFiltersProps {
  search: string;
  status: "All" | InquiryStatus;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: "All" | InquiryStatus) => void;
}

export function InquiryFilters({
  search,
  status,
  onSearchChange,
  onStatusChange,
}: InquiryFiltersProps) {
  const t = useTranslations("landlord.inquiries");
  const tStatuses = useTranslations("common.statuses");

  const tabLabel = (tab: "All" | InquiryStatus) => {
    if (tab === "All") return t("tabAll");
    if (tab === "New") return tStatuses("new");
    if (tab === "Replied") return tStatuses("replied");
    return tStatuses("archived");
  };

  return (
    <div className="flex flex-col gap-3 border border-line bg-white p-3 shadow-2xs lg:flex-row lg:items-center lg:justify-between">
      <DashboardSearchInput
        value={search}
        onChange={onSearchChange}
        placeholder={t("searchPlaceholder")}
        label={t("searchAria")}
        className="w-full lg:max-w-md"
      />
      <div
        role="tablist"
        aria-label={t("filterAria")}
        className="flex flex-wrap gap-1.5"
      >
        {TABS.map((tab) => {
          const active = status === tab;
          return (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onStatusChange(tab)}
              className={`h-9 cursor-pointer border px-3 text-xs font-semibold transition-colors ${
                active
                  ? "border-ink bg-ink text-white"
                  : "border-line bg-white text-body hover:bg-surface hover:text-ink"
              }`}
            >
              {tabLabel(tab)}
            </button>
          );
        })}
      </div>
    </div>
  );
}
