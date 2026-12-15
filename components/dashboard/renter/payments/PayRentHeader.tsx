"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useTranslations } from "next-intl";

interface Props {
  leaseId?: string | null;
}

export function PayRentHeader({ leaseId }: Props) {
  const t = useTranslations("renter.payments.payRent");
  const backHref = leaseId
    ? `/renter/payments?leaseId=${encodeURIComponent(leaseId)}`
    : "/renter/payments";

  return (
    <div>
      <Link
        href={backHref}
        className="mb-3 inline-flex items-center gap-2 text-xs font-semibold text-body transition-colors hover:text-brand"
      >
        <ArrowLeft className="size-4" />
        {t("backToPayments")}
      </Link>
      <h2 className="text-xl font-bold text-ink sm:text-2xl">{t("title")}</h2>
      <p className="mt-1 text-sm text-body">{t("subtitle")}</p>
    </div>
  );
}
