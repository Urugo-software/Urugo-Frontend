import { Download, FileText } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { RenterPaymentDto } from "@/lib/api/renter-payments.api";
import type { AppLocale } from "@/i18n/config";
import { formatDateLocalized, formatRwfLocalized } from "@/i18n/formatting";

function safeReceiptHref(value: string | null): string | null {
  // Backend is authoritative for URL validation (renterReceiptUrl in payment.service.ts).
  // This frontend check is defensive validation: prevents rendering unsafe URLs if
  // response is somehow compromised in transit. Validation logic mirrors backend exactly.
  if (!value) return null;
  try {
    const url = new URL(value);
    if (
      url.protocol !== "https:" ||
      url.hostname !== "res.cloudinary.com" ||
      url.username ||
      url.password ||
      url.search ||
      url.hash
    ) {
      return null;
    }
    return url.toString();
  } catch {
    return null;
  }
}

export function RenterReceiptCard({ payment }: { payment: RenterPaymentDto }) {
  const t = useTranslations("renter.documents");
  const tp = useTranslations("renter.payments");
  const locale = useLocale() as AppLocale;
  const href = safeReceiptHref(payment.receiptUrl);

  if (!href) return null;

  return (
    <article className="flex flex-wrap items-center justify-between gap-3 border border-line bg-white p-4 shadow-2xs">
      <div className="flex min-w-0 items-center gap-3">
        <div className="grid size-10 shrink-0 place-items-center border border-line bg-surface text-brand-blue">
          <FileText aria-hidden="true" className="size-5" />
        </div>
        <div className="min-w-0">
          <h4 className="truncate text-sm font-semibold text-ink">
            {t("categories.paymentReceipt")}
          </h4>
          <p className="text-sm text-faint">
            {formatRwfLocalized(payment.amount, locale)} ·{" "}
            {formatDateLocalized(payment.paidDate ?? payment.createdAt, locale)}
          </p>
        </div>
      </div>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex h-8 items-center gap-1.5 border border-line px-3 text-sm font-semibold text-ink hover:bg-surface"
      >
        <Download aria-hidden="true" className="size-3.5" />
        {tp("history.viewReceipt")}
      </a>
    </article>
  );
}
