import { useTranslations } from "next-intl";
import { DashboardSearchInput } from "@/components/shared/DashboardSearchInput";
import { ViewModeToggle } from "@/components/shared/ViewModeToggle";
import { Button } from "@/components/ui/button";
import type { PropertyUnitFilter } from "@/hooks/usePropertyTenancies";
import type { ViewMode } from "@/utils/portfolio-layout";

const FILTER_OPTIONS: readonly { key: PropertyUnitFilter; labelKey: string }[] = [
  { key: "all", labelKey: "filterAll" },
  { key: "occupied", labelKey: "filterOccupied" },
  { key: "vacant", labelKey: "filterVacant" },
  { key: "inactive", labelKey: "filterInactive" },
];

interface PropertyUnitsToolbarProps {
  searchTerm: string;
  unitFilter: PropertyUnitFilter;
  viewMode: ViewMode;
  onSearchChange: (value: string) => void;
  onFilterChange: (value: PropertyUnitFilter) => void;
  onViewModeChange: (value: ViewMode) => void;
}

export function PropertyUnitsToolbar({
  searchTerm,
  unitFilter,
  viewMode,
  onSearchChange,
  onFilterChange,
  onViewModeChange,
}: PropertyUnitsToolbarProps) {
  const t = useTranslations("landlord.tenancies.propertyView");

  return (
    <div className="flex flex-col gap-3 border border-line bg-white p-3 shadow-2xs lg:flex-row lg:items-center lg:justify-between">
      <DashboardSearchInput
        value={searchTerm}
        onChange={onSearchChange}
        placeholder={t("searchPlaceholder")}
        label={t("searchAria")}
        className="w-full lg:max-w-md"
      />
      <div className="flex flex-wrap items-center gap-2">
        <div role="group" aria-label={t("filterUnitsAria")} className="flex flex-wrap gap-1.5">
          {FILTER_OPTIONS.map(({ key, labelKey }) => (
            <Button
              key={key}
              type="button"
              aria-pressed={unitFilter === key}
              variant={unitFilter === key ? "default" : "outline"}
              onClick={() => onFilterChange(key)}
              className="h-9 cursor-pointer rounded-none px-3 text-xs font-semibold"
            >
              {t(labelKey)}
            </Button>
          ))}
        </div>
        <ViewModeToggle value={viewMode} onChange={onViewModeChange} label={t("unitsLayoutLabel")} />
      </div>
    </div>
  );
}
