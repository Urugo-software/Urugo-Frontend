"use client";

import Link from "next/link";
import { ArrowUpRight, Building2, FileEdit, GripVertical } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { AppLocale } from "@/i18n/config";
import { formatDateLocalized } from "@/i18n/formatting";
import { cn } from "@/lib/utils";
import type { Agreement } from "@/types/agreement.types";
import { AgreementStatusBadge, getStatusDotClass } from "../AgreementStatusBadge";
import { isAgreementEditable } from "./agreement-list.config";

interface AgreementFolderCardProps {
  agreement: Agreement;
  isDragging?: boolean;
  isDragOver?: boolean;
  onDragStart?: (id: string) => void;
  onDragOver?: (e: React.DragEvent, id: string) => void;
  onDrop?: (targetId: string) => void;
  onDragEnd?: () => void;
}

export function AgreementFolderCard({
  agreement,
  isDragging = false,
  isDragOver = false,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
}: AgreementFolderCardProps) {
  const t = useTranslations("landlord.agreements.list");
  const locale = useLocale() as AppLocale;
  const editable = isAgreementEditable(agreement.status);
  const viewHref = `/landlord/agreements/${encodeURIComponent(agreement.id)}`;
  const editHref = `/landlord/agreements/${encodeURIComponent(agreement.id)}/edit`;

  return (
    <article
      draggable={Boolean(onDragStart)}
      onDragStart={(e) => { e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", agreement.id); onDragStart?.(agreement.id); }}
      onDragOver={(e) => { e.preventDefault(); e.dataTransfer.dropEffect = "move"; onDragOver?.(e, agreement.id); }}
      onDrop={(e) => { e.preventDefault(); onDrop?.(agreement.id); }}
      onDragEnd={() => onDragEnd?.()}
      className={cn("group relative flex flex-col pt-5 transition-opacity", isDragging && "opacity-45")}
    >
      <div className="pointer-events-none absolute left-0 top-0 z-10 flex h-6 max-w-[78%] items-center gap-1.5 border border-b-0 border-line bg-surface px-2.5 transition-colors group-hover:border-brand-blue/50">
        <span aria-hidden="true" className={`size-1.5 shrink-0 rounded-full ${getStatusDotClass(agreement.status)}`} />
        <AgreementStatusBadge status={agreement.status} showDot={false} className="truncate text-[11px] font-semibold tracking-tight" />
      </div>

      <div aria-hidden="true" className="pointer-events-none absolute inset-x-3 top-1.5 h-3.5 border border-b-0 border-line/70 bg-surface/60 transition-transform duration-200 group-hover:-translate-y-0.5" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-1.5 top-2.5 flex h-3.5 items-center justify-end border border-b-0 border-line bg-white px-2 transition-transform duration-200 group-hover:-translate-y-1">
        <span className="font-mono text-[10px] font-medium text-faint">v{agreement.version}</span>
      </div>

      <div
        className={cn(
          "relative z-10 flex flex-1 flex-col justify-between gap-4 border bg-white p-4 shadow-2xs transition-all duration-200",
          isDragOver
            ? "border-brand-blue ring-2 ring-brand-blue/25"
            : "border-line group-hover:border-brand-blue/50 group-hover:shadow-xs",
        )}
      >
        <div className="flex items-start gap-2">
          {onDragStart && (
            <span
              aria-hidden="true"
              className="mt-0.5 shrink-0 cursor-grab text-faint transition-colors hover:text-brand-blue active:cursor-grabbing"
            >
              <GripVertical className="size-4" />
            </span>
          )}
          <Link href={viewHref} className="block min-w-0 flex-1 space-y-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue">
            <div className="flex items-start justify-between gap-2">
              <h3 className="truncate text-[15px] font-bold leading-snug tracking-tight text-ink group-hover:text-brand-blue group-hover:underline">
                {agreement.renter.name}
              </h3>
              <ArrowUpRight aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-faint transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand-blue" />
            </div>
            <p className="inline-flex max-w-full items-center gap-1.5 text-[12.5px] font-medium text-body">
              <Building2 aria-hidden="true" className="size-3.5 shrink-0 text-faint" />
              <span className="truncate">
                {agreement.property.name} &middot; {t("unitLabel", { unit: agreement.property.unitNumber })}
              </span>
            </p>
          </Link>
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-line/70 pt-3 text-[11.5px]">
          <div className="min-w-0 truncate">
            <span className="font-mono font-medium text-body">{agreement.referenceNumber}</span>
            <span className="mx-1.5 text-line">&middot;</span>
            <span className="text-faint">{formatDateLocalized(agreement.updatedAt, locale)}</span>
          </div>
          <div className="flex shrink-0 items-center gap-2.5">
            {editable && (
              <Link href={editHref} aria-label={t("actions.editClauses")} title={t("actions.editClauses")} className="inline-flex items-center text-ink transition-colors hover:text-brand-blue">
                <FileEdit aria-hidden="true" className="size-3.5" />
              </Link>
            )}
            <Link href={viewHref} className="font-semibold text-brand-blue hover:underline">
              {t("actions.view")}
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
