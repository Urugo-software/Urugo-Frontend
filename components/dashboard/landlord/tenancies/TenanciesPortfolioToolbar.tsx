import { useTranslations } from "next-intl";
import { DashboardSearchInput } from "@/components/shared/DashboardSearchInput";
import type { PortfolioStatusFilter } from "@/hooks/useLandlordTenanciesPortfolio";

interface TenanciesPortfolioToolbarProps {
  search: string;
  statusFilter: PortfolioStatusFilter;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: PortfolioStatusFilter) => void;
}

const STATUS_OPTIONS: readonly PortfolioStatusFilter[] = [
  "ALL",
  "PENDING",
  "ACTIVE",
  "GRACE_PERIOD",
  "INACTIVE",
  "EXPIRED",
  "TERMINATED",
];

export function TenanciesPortfolioToolbar({
  search,
  statusFilter,
  onSearchChange,
  onStatusChange,
}: TenanciesPortfolioToolbarProps) {
  const t = useTranslations("landlord.tenancies.portfolio");
  const tStatus = useTranslations("landlord.tenancies.leaseStatus");

  return (
    <div className="flex flex-col gap-3 border border-line bg-white p-3 shadow-2xs lg:flex-row lg:items-center">
      <DashboardSearchInput
        value={search}
        onChange={onSearchChange}
        placeholder={t("searchPlaceholder")}
        label={t("searchAria")}
        className="w-full lg:flex-1"
      />

      <div className="flex flex-wrap items-center gap-2">
        <select
          aria-label={t("filterStatusAria")}
          value={statusFilter}
          onChange={(e) => onStatusChange(e.target.value as PortfolioStatusFilter)}
          className="h-10 rounded-none border border-line bg-white px-3 text-xs font-semibold text-ink max-sm:flex-1"
        >
          {STATUS_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {option === "ALL" ? t("allStatuses") : tStatus(option)}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
