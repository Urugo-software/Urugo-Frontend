import type { LandlordPaymentStatus } from "@/api/landlord-payments.api";

const STATUS_TABS: Array<"ALL" | LandlordPaymentStatus> = [
  "ALL",
  "PENDING",
  "CONFIRMED",
  "PAID",
  "FAILED",
  "CANCELLED",
  "EXPIRED",
  "REFUNDED",
  "REVERSED",
];

interface PaymentStatusTabsProps {
  activeTab: "ALL" | LandlordPaymentStatus;
  ariaLabel: string;
  getLabel: (tab: "ALL" | LandlordPaymentStatus) => string;
  onChange: (tab: "ALL" | LandlordPaymentStatus) => void;
}

export function PaymentStatusTabs({
  activeTab,
  ariaLabel,
  getLabel,
  onChange,
}: PaymentStatusTabsProps) {
  return (
    <div role="tablist" aria-label={ariaLabel} className="flex flex-wrap gap-2.5">
      {STATUS_TABS.map((tab) => {
        const isActive = activeTab === tab;
        return (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(tab)}
            className={`h-10 cursor-pointer rounded-none border px-4 text-sm font-semibold tracking-tight transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] ${
              isActive
                ? "border-[#1D4ED8] bg-[#1D4ED8] text-white hover:bg-[#1E40AF]"
                : "border-line bg-white text-ink hover:border-[#1D4ED8]/50 hover:text-[#1D4ED8]"
            }`}
          >
            {getLabel(tab)}
          </button>
        );
      })}
    </div>
  );
}
