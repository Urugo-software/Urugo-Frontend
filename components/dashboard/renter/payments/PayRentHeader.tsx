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
    <header className="space-y-2 border-b border-line pb-4">
      <Link
        href={backHref}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-body transition-colors hover:text-brand"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        {t("backToPayments")}
      </Link>
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-ink">{t("title")}</h1>
        <p className="mt-1 text-sm text-body">{t("subtitle")}</p>
      </div>
    </header>
  );
}
