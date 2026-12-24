import Link from "next/link";
import { CreditCard } from "lucide-react";
import { useTranslations } from "next-intl";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface RenterGreetingHeaderProps {
  name: string;
  avatar?: string | null;
  propertyName?: string | null;
  propertyLocation?: string | null;
  primaryLeaseId?: string | null;
  hasPendingRent: boolean;
}

export function RenterGreetingHeader({
  name,
  avatar,
  propertyName,
  propertyLocation,
  primaryLeaseId,
  hasPendingRent,
}: RenterGreetingHeaderProps) {
  const t = useTranslations("renter.overview");
  const displayName = name.trim() || t("renterFallbackName");
  const firstName = displayName.split(/\s+/)[0] || displayName;
  const hour = new Date().getHours();
  const greetingKey =
    hour < 12 ? "morning" : hour < 18 ? "afternoon" : "evening";

  const leaseQuery = primaryLeaseId
    ? `?leaseId=${encodeURIComponent(primaryLeaseId)}`
    : "";
  const paymentHref = hasPendingRent
    ? `/renter/payments/pay-rent${leaseQuery}`
    : `/renter/payments${leaseQuery}`;

  return (
    <div className="flex flex-col justify-between gap-4 border border-line bg-white p-4 shadow-2xs sm:flex-row sm:items-center sm:p-5">
      <div className="flex min-w-0 items-center gap-4">
        <UserAvatar
          src={avatar ?? undefined}
          name={displayName}
          className="size-14 sm:size-16"
        />
        <div className="min-w-0 space-y-1">
          <h2 className="truncate text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            {t(`greeting.${greetingKey}`, { name: firstName })}
          </h2>
          <p className="truncate text-sm leading-relaxed text-body md:text-[15px]">
            {propertyName ? (
              <>
                <span className="font-semibold text-ink">{propertyName}</span>
                {propertyLocation ? <> &middot; {propertyLocation}</> : null}
              </>
            ) : (
              t("noActiveLease")
            )}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Link
          href={paymentHref}
          className={cn(
            buttonVariants({ variant: hasPendingRent ? "default" : "outline" }),
            "h-10 rounded-none px-4 text-xs font-semibold",
          )}
        >
          <CreditCard aria-hidden="true" className="size-4" />
          {hasPendingRent ? t("makeAPayment") : t("viewPayments")}
        </Link>
      </div>
    </div>
  );
}
