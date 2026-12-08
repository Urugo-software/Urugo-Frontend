"use client";

import Link from "next/link";
import { ArrowUpRight, Building2, FileEdit } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { AppLocale } from "@/i18n/config";
import { formatDateLocalized } from "@/i18n/formatting";
import type { Agreement } from "@/types/agreement.types";
import { AgreementStatusBadge, getStatusDotClass } from "../AgreementStatusBadge";
import { isAgreementEditable } from "./agreement-list.config";

interface AgreementFolderCardProps {
  agreement: Agreement;
}

export function AgreementFolderCard({ agreement }: AgreementFolderCardProps) {
  const t = useTranslations("landlord.agreements.list");
  const locale = useLocale() as AppLocale;
  const editable = isAgreementEditable(agreement.status);
  const viewHref = `/landlord/agreements/${encodeURIComponent(agreement.id)}`;
  const editHref = `/landlord/agreements/${encodeURIComponent(agreement.id)}/edit`;

  return (
    <article className="group relative flex flex-col pt-4.5">
      {/* Stacked folder tab (top-left) */}
      <div className="pointer-events-none absolute left-0 top-0 z-10 flex h-5.5 max-w-[70%] items-center gap-1.5 border border-b-0 border-line bg-surface px-2.5 transition-colors group-hover:border-ink/40">
        <span
          aria-hidden="true"
          className={`size-1.5 shrink-0 rounded-full ${getStatusDotClass(agreement.status)}`}
        />
        <AgreementStatusBadge
          status={agreement.status}
          showDot={false}
          className="truncate text-[10.5px] font-semibold"
        />
      </div>

      {/* Back stacked sheets peeking out */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-3 top-1.5 h-3 border border-b-0 border-line/70 bg-surface/60 transition-transform duration-200 group-hover:-translate-y-0.5"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-1.5 top-2.5 flex h-3 items-center justify-end border border-b-0 border-line bg-white px-2 transition-transform duration-200 group-hover:-translate-y-1"
      >
        <span className="font-mono text-[9.5px] text-faint">v{agreement.version}</span>
      </div>

      {/* Front folder body */}
      <div className="relative z-10 flex flex-1 flex-col justify-between gap-3 border border-line bg-white p-3.5 shadow-2xs transition-all duration-200 group-hover:border-ink/40 group-hover:shadow-xs">
        <Link href={viewHref} className="block min-w-0 space-y-1.5 focus-visible:outline-none">
          <div className="flex items-start justify-between gap-2">
            <h3 className="truncate text-[13.5px] font-bold text-ink group-hover:underline">
              {agreement.renter.name}
            </h3>
            <ArrowUpRight
              aria-hidden="true"
              className="mt-0.5 size-3.5 shrink-0 text-faint transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-ink"
            />
          </div>

          <p className="inline-flex max-w-full items-center gap-1.5 text-xs text-body">
            <Building2 aria-hidden="true" className="size-3 shrink-0 text-faint" />
            <span className="truncate">
              {agreement.property.name} &middot; {t("unitLabel", { unit: agreement.property.unitNumber })}
            </span>
          </p>
        </Link>

        <div className="flex items-center justify-between gap-2 border-t border-line/70 pt-2.5 text-[11px]">
          <div className="min-w-0 truncate">
            <span className="font-mono text-faint">{agreement.referenceNumber}</span>
            <span className="mx-1.5 text-line">&middot;</span>
            <span className="text-faint">{formatDateLocalized(agreement.updatedAt, locale)}</span>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {editable && (
              <Link
                href={editHref}
                aria-label={t("actions.editClauses")}
                title={t("actions.editClauses")}
                className="inline-flex items-center gap-1 font-semibold text-ink transition-colors hover:text-brand-blue"
              >
                <FileEdit aria-hidden="true" className="size-3" />
              </Link>
            )}
            <Link
              href={viewHref}
              className="font-semibold text-brand-blue hover:underline"
            >
              {t("actions.view")}
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
