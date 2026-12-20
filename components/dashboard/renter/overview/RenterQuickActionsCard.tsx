"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Building2,
  Folder,
  History,
  ScrollText,
} from "lucide-react";
import { useTranslations } from "next-intl";

const LEASE_SCOPED_PATHS = new Set(["/renter/property", "/renter/lease"]);

const QUICK_ACTIONS = [
  { key: "myProperty", href: "/renter/property", icon: Building2 },
  { key: "leaseAgreement", href: "/renter/lease", icon: ScrollText },
  { key: "documentsAndReceipts", href: "/renter/documents", icon: Folder },
  { key: "rentalHistory", href: "/renter/rental-history", icon: History },
] as const;

export function RenterQuickActionsCard() {
  const t = useTranslations("renter.overview.quickActions");
  const leaseId = useSearchParams().get("leaseId");

  return (
    <section className="border border-line bg-white p-5 shadow-2xs">
      <h3 className="mb-3 text-[13px] font-semibold uppercase tracking-wider text-faint">
        {t("title")}
      </h3>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {QUICK_ACTIONS.map(({ key, href, icon: Icon }) => {
          const targetHref =
            leaseId && LEASE_SCOPED_PATHS.has(href)
              ? `${href}?leaseId=${encodeURIComponent(leaseId)}`
              : href;
          return (
            <Link
              key={key}
              href={targetHref}
              className="flex items-center gap-3 border border-line bg-white px-4 py-3 text-sm font-semibold text-ink transition-colors hover:border-ink/40 hover:bg-surface"
            >
              <Icon aria-hidden="true" className="size-4 shrink-0 text-brand-blue" />
              <span className="truncate">{t(key)}</span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
