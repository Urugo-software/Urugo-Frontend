import Link from "next/link";
import { ArrowRight, UserMinus, XCircle } from "lucide-react";
import { useTranslations } from "next-intl";
import type { LandlordRenterView } from "@/types/landlord-renter";

interface RenterRowActionsProps {
  renter: LandlordRenterView;
  isBusy?: boolean;
  onRequestRemove?: (renter: LandlordRenterView) => void;
  onRequestCancelRegistration?: (renter: LandlordRenterView) => void;
}

export function RenterRowActions({
  renter,
  isBusy = false,
  onRequestRemove,
  onRequestCancelRegistration,
}: RenterRowActionsProps) {
  const t = useTranslations("landlord.renters.list");
  const { canRemove, canCancelRegistration } = renter.removalEligibility;

  return (
    <div className="inline-flex flex-wrap items-center justify-end gap-2.5">
      {canRemove && onRequestRemove && (
        <button
          type="button"
          disabled={isBusy}
          onClick={() => onRequestRemove(renter)}
          className="inline-flex h-7 cursor-pointer items-center gap-1 border border-line bg-white px-2.5 text-xs font-semibold text-rose-700 transition-colors hover:border-rose-300 hover:bg-rose-50 disabled:opacity-60"
        >
          <UserMinus aria-hidden="true" className="size-3.5" />
          <span>{t("removeRenter")}</span>
        </button>
      )}
      {canCancelRegistration && onRequestCancelRegistration && (
        <button
          type="button"
          disabled={isBusy}
          onClick={() => onRequestCancelRegistration(renter)}
          className="inline-flex h-7 cursor-pointer items-center gap-1 border border-line bg-white px-2.5 text-xs font-semibold text-rose-700 transition-colors hover:border-rose-300 hover:bg-rose-50 disabled:opacity-60"
        >
          <XCircle aria-hidden="true" className="size-3.5" />
          <span>{t("cancelRegistration")}</span>
        </button>
      )}
      <Link href={`/landlord/renters/${renter.id}`} className="inline-flex h-7 items-center gap-1 text-xs font-semibold text-brand-blue hover:underline">
        <span>{t("view")}</span>
        <ArrowRight aria-hidden="true" className="size-3.5" />
      </Link>
    </div>
  );
}
