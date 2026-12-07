import { useTranslations } from "next-intl";
import { ChevronDown } from "lucide-react";
import type { LandlordInquiryBackendStatus } from "@/api/landlord-inquiries.api";
import { DashboardSearchInput } from "@/components/shared/DashboardSearchInput";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export type InquiryFilterStatus = "ALL" | LandlordInquiryBackendStatus;

const TABS: InquiryFilterStatus[] = [
  "ALL",
  "NEW",
  "READ",
  "REPLIED",
  "ARCHIVED",
];

export interface InquiryPropertyOption {
  id: string;
  title: string;
}

interface InquiryFiltersProps {
  search: string;
  status: InquiryFilterStatus;
  propertyId: string;
  properties: InquiryPropertyOption[];
  onSearchChange: (value: string) => void;
  onStatusChange: (value: InquiryFilterStatus) => void;
  onPropertyChange: (propertyId: string) => void;
}

export function InquiryFilters({
  search,
  status,
  propertyId,
  properties,
  onSearchChange,
  onStatusChange,
  onPropertyChange,
}: InquiryFiltersProps) {
  const t = useTranslations("landlord.inquiries");
  const tStatuses = useTranslations("common.statuses");

  const tabLabel = (tab: InquiryFilterStatus) => {
    if (tab === "ALL") return t("tabAll");
    if (tab === "NEW") return tStatuses("new");
    if (tab === "READ") return tStatuses("read");
    if (tab === "REPLIED") return tStatuses("replied");
    return tStatuses("archived");
  };

  const selectedPropertyLabel =
    properties.find((item) => item.id === propertyId)?.title ??
    t("allProperties");

  return (
    <div className="flex flex-col gap-3 border border-line bg-white p-3 shadow-2xs lg:flex-row lg:items-center lg:justify-between">
      <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center">
        <DashboardSearchInput
          value={search}
          onChange={onSearchChange}
          placeholder={t("searchPlaceholder")}
          label={t("searchAria")}
          className="w-full lg:max-w-sm"
        />

        {properties.length > 0 && (
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  type="button"
                  variant="outline"
                  aria-label={t("propertyFilterAria")}
                  className="h-9 max-w-full justify-between gap-2 rounded-none border-line bg-white px-3 text-xs font-medium text-ink sm:max-w-56"
                >
                  <span className="truncate">{selectedPropertyLabel}</span>
                  <ChevronDown
                    aria-hidden="true"
                    className="size-3.5 shrink-0 text-faint"
                  />
                </Button>
              }
            />
            <DropdownMenuContent
              align="start"
              className="max-h-64 min-w-52 overflow-y-auto bg-white"
            >
              <DropdownMenuItem onClick={() => onPropertyChange("")}>
                {t("allProperties")}
              </DropdownMenuItem>
              {properties.map((property) => (
                <DropdownMenuItem
                  key={property.id}
                  onClick={() => onPropertyChange(property.id)}
                >
                  {property.title}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>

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
