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
            className={`h-10 cursor-pointer rounded-none border px-4 text-sm font-semibold tracking-tight transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand ${
              isActive
                ? "border-brand bg-brand text-white hover:bg-brand/90"
                : "border-line bg-white text-ink hover:border-brand/50 hover:text-brand"
            }`}
          >
            {getLabel(tab)}
          </button>
        );
      })}
    </div>
  );
}
