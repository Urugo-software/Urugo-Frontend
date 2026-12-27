"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { StatusBadge } from "@/components/shared/StatusBadge";
import type { AppLocale } from "@/i18n/config";
import { formatRwfLocalized } from "@/i18n/formatting";
import { useAdminWorkspace } from "@/store/admin-workspace.store";
import { getAdminStatusTone } from "@/utils/admin-status-tone";

export function AdminRecentPayments() {
  const t = useTranslations("admin.overview.recentPayments");
  const tActions = useTranslations("common.actions");
  const locale = useLocale() as AppLocale;
  const payments = useAdminWorkspace((s) => s.payments);

  return (
    <section className="border border-line bg-white shadow-2xs">
      <div className="flex items-center justify-between gap-3 border-b border-line px-6 py-5">
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-faint">{t("title")}</h3>
          <p className="mt-1.5 text-sm leading-relaxed tracking-wide text-body">{t("subtitle")}</p>
        </div>
        <Link
          href="/admin/payments"
          className="text-xs font-semibold tracking-wide text-brand-blue hover:underline"
        >
          {tActions("viewAll")}
        </Link>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-left">
          <thead className="border-b border-line bg-surface/70 text-xs font-semibold uppercase tracking-wider text-faint">
            <tr>
              <th className="px-6 py-3">{t("colTx")}</th>
              <th className="px-6 py-3">{t("colRenter")}</th>
              <th className="px-6 py-3">{t("colProperty")}</th>
              <th className="px-6 py-3 text-right">{t("colAmount")}</th>
              <th className="px-6 py-3">{t("colStatus")}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {payments.slice(0, 5).map((payment) => (
              <tr
                key={payment.transactionId}
                className="text-sm tracking-wide hover:bg-surface/40"
              >
                <td className="px-6 py-3.5 font-semibold tabular-nums">
                  <Link
                    href={`/admin/payments/${encodeURIComponent(payment.transactionId)}`}
                    className="text-brand-blue hover:underline"
                  >
                    {payment.transactionId}
                  </Link>
                </td>
                <td className="px-6 py-3.5 font-medium text-ink">
                  {payment.renterName}
                </td>
                <td className="px-6 py-3.5 text-body">
                  {payment.propertyTitle}
                </td>
                <td className="px-6 py-3.5 text-right font-semibold tabular-nums text-ink">
                  {formatRwfLocalized(payment.amountRwf, locale)}
                </td>
                <td className="px-6 py-3.5">
                  <StatusBadge
                    label={payment.status}
                    tone={getAdminStatusTone(payment.status)}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
