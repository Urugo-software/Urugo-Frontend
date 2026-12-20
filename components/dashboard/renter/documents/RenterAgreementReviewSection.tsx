"use client";

import { useState } from "react";
import { CheckCircle2, ChevronDown, ChevronUp, FileText, MessageSquare } from "lucide-react";
import toast from "react-hot-toast";
import { useLocale, useTranslations } from "next-intl";
import SectionError from "@/components/shared/SectionError";
import SectionLoading from "@/components/shared/SectionLoading";
import type { LeaseAgreementDto } from "@/api/lease-agreements.api";
import { StatusBadge, type StatusTone } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import type { AppLocale } from "@/i18n/config";
import { formatRwfLocalized } from "@/i18n/formatting";
import { useRenterLeaseAgreements, useSubmitRenterAgreementReview } from "@/hooks/query/lease-agreements.hooks";
import { extractApiErrorMessage } from "@/utils/rental-debt";

const STATUS_TONE: Record<LeaseAgreementDto["status"], StatusTone> = {
  DRAFT: "neutral",
  SENT_FOR_REVIEW: "warning",
  CHANGES_REQUESTED: "danger",
  APPROVED: "success",
};

export function RenterAgreementReviewSection() {
  const t = useTranslations("renter.documents.agreements");
  const locale = useLocale() as AppLocale;
  const query = useRenterLeaseAgreements();
  const submitReview = useSubmitRenterAgreementReview();
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [noteById, setNoteById] = useState<Record<string, string>>({});

  const agreements = query.data ?? [];
  if (query.isLoading) return <SectionLoading message={t("loading")} />;
  if (query.isError) return <SectionError message={t("loadError")} onRetry={() => void query.refetch()} />;
  if (agreements.length === 0) return null;

  async function handleReview(id: string, decision: "APPROVE" | "REQUEST_CHANGES") {
    const note = (noteById[id] ?? "").trim();
    if (decision === "REQUEST_CHANGES" && note.length < 5) {
      toast.error(t("noteRequired"));
      return;
    }
    try {
      await submitReview.mutateAsync({ id, payload: { decision, ...(note ? { note } : {}) } });
      toast.success(decision === "APPROVE" ? t("toastApproved") : t("toastChangesRequested"));
    } catch (error) {
      toast.error(extractApiErrorMessage(error, t("reviewFailed")));
    }
  }

  return (
    <section className="space-y-4">
      <div>
        <h3 className="text-base font-bold text-ink">{t("heading")}</h3>
        <p className="text-sm text-body">{t("subtitle")}</p>
      </div>
      <div className="space-y-3">
        {agreements.map((agr) => {
          const isOpen = expandedId === agr.id;
          const canReview = agr.status === "SENT_FOR_REVIEW" || agr.status === "CHANGES_REQUESTED";
          return (
            <article key={agr.id} className="space-y-3 border border-line bg-white p-5 shadow-2xs">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <FileText aria-hidden="true" className="size-4 text-faint" />
                    <h4 className="text-sm font-bold text-ink">{agr.lease.property.title}</h4>
                    <StatusBadge label={t(`states.${agr.status}`)} tone={STATUS_TONE[agr.status]} />
                  </div>
                  <p className="text-sm text-body">
                    <span className="font-mono">{agr.referenceNumber}</span> &middot; {agr.landlord.name} &middot; {formatRwfLocalized(agr.lease.monthlyRent, locale)}
                  </p>
                </div>
                <button type="button" onClick={() => setExpandedId(isOpen ? null : agr.id)} className="inline-flex cursor-pointer items-center gap-1 text-[13px] font-semibold text-ink hover:underline">
                  <span>{isOpen ? t("hideClauses") : t("viewClauses", { count: agr.articles.length })}</span>
                  {isOpen ? <ChevronUp className="size-3.5" /> : <ChevronDown className="size-3.5" />}
                </button>
              </div>
              {isOpen && (
                <div className="max-h-72 space-y-3 overflow-y-auto border-t border-line pt-3 text-sm">
                  {agr.articles.map((art) => (
                    <div key={art.id} className="space-y-1 border-b border-line pb-2 last:border-0">
                      <p className="font-bold text-ink">{art.number}. {art.title}</p>
                      <p className="whitespace-pre-line font-contract leading-relaxed text-body">{art.content}</p>
                    </div>
                  ))}
                </div>
              )}
              {canReview && (
                <div className="space-y-2.5 border-t border-line pt-3">
                  <textarea rows={2} value={noteById[agr.id] ?? ""} onChange={(e) => setNoteById((p) => ({ ...p, [agr.id]: e.target.value }))} placeholder={t("notePlaceholder")} className="w-full border border-line bg-surface/30 p-2.5 text-sm text-ink" />
                  <div className="flex flex-wrap justify-end gap-2">
                    <Button type="button" variant="outline" disabled={submitReview.isPending} onClick={() => void handleReview(agr.id, "REQUEST_CHANGES")} className="h-8.5 gap-1.5 rounded-none text-[13px]">
                      <MessageSquare aria-hidden="true" className="size-3.5" /><span>{t("requestChangesBtn")}</span>
                    </Button>
                    <Button type="button" disabled={submitReview.isPending} onClick={() => void handleReview(agr.id, "APPROVE")} className="h-8.5 gap-1.5 rounded-none bg-ink text-[13px] text-white hover:bg-black">
                      <CheckCircle2 aria-hidden="true" className="size-3.5" /><span>{t("approveBtn")}</span>
                    </Button>
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
