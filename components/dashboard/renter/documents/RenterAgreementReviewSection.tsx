"use client";

import { useState } from "react";
import { CheckCircle2, ChevronDown, ChevronUp, FileText, MessageSquare, Printer } from "lucide-react";
import toast from "react-hot-toast";
import { useLocale, useTranslations } from "next-intl";
import { mapLeaseAgreementDtoToAgreement, type LeaseAgreementDto } from "@/api/lease-agreements.api";
import { AgreementDocumentView } from "@/components/dashboard/landlord/agreements/preview/AgreementDocumentView";
import SectionError from "@/components/shared/SectionError";
import SectionLoading from "@/components/shared/SectionLoading";
import { StatusBadge, type StatusTone } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { useRenterLeaseAgreements, useSubmitRenterAgreementReview } from "@/hooks/query/lease-agreements.hooks";
import type { AppLocale } from "@/i18n/config";
import { formatRwfLocalized } from "@/i18n/formatting";
import type { AgreementLanguage } from "@/types/agreement.types";
import { extractApiErrorMessage } from "@/utils/rental-debt";

const STATUS_TONE: Record<LeaseAgreementDto["status"], StatusTone> = {
  DRAFT: "neutral", SENT_FOR_REVIEW: "warning", CHANGES_REQUESTED: "danger", APPROVED: "success", CONFIRMED_BY_BOTH: "success",
};

export function RenterAgreementReviewSection({ search = "" }: { search?: string }) {
  const t = useTranslations("renter.documents.agreements");
  const locale = useLocale() as AppLocale;
  const query = useRenterLeaseAgreements();
  const submitReview = useSubmitRenterAgreementReview();
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [langById, setLangById] = useState<Record<string, AgreementLanguage>>({});
  const [noteById, setNoteById] = useState<Record<string, string>>({});
  const [consentById, setConsentById] = useState<Record<string, boolean>>({});

  if (query.isLoading) return <SectionLoading message={t("loading")} />;
  if (query.isError) return <SectionError message={t("loadError")} onRetry={() => void query.refetch()} />;

  const agreements = (query.data ?? []).filter((agr) => !search || `${agr.referenceNumber} ${agr.lease.property.title} ${agr.landlord.name}`.toLowerCase().includes(search));
  if (agreements.length === 0) return null;

  async function handleReview(id: string, decision: "APPROVE" | "REQUEST_CHANGES") {
    const note = (noteById[id] ?? "").trim();
    if (decision === "REQUEST_CHANGES" && note.length < 5) { toast.error(t("noteRequired")); return; }
    if (decision === "APPROVE" && !consentById[id]) { toast.error(t("consentRequired")); return; }
    try {
      await submitReview.mutateAsync({ id, payload: { decision, ...(note ? { note } : {}) } });
      toast.success(decision === "APPROVE" ? t("toastApproved") : t("toastChangesRequested"));
    } catch (error) {
      toast.error(extractApiErrorMessage(error, t("reviewFailed")));
    }
  }

  return (
    <section className="space-y-4">
      {agreements.map((agr) => {
        const isOpen = expandedId === agr.id;
        const canReview = agr.status === "SENT_FOR_REVIEW" || agr.status === "CHANGES_REQUESTED";
        const mapped = isOpen ? mapLeaseAgreementDtoToAgreement(agr) : null;
        const displayLang: AgreementLanguage = langById[agr.id] ?? (locale === "rw" ? "rw" : "en");

        return (
          <article key={agr.id} className="overflow-hidden border border-line bg-white shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-4 p-5 print:hidden">
              <div className="flex min-w-0 items-center gap-3.5">
                <div className="flex size-10 shrink-0 items-center justify-center border border-line bg-surface/60">
                  <FileText aria-hidden="true" className="size-4 text-ink" />
                </div>
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="truncate text-sm font-bold text-ink">{agr.lease.property.title}</h4>
                    <StatusBadge label={t(`states.${agr.status}`)} tone={STATUS_TONE[agr.status]} />
                  </div>
                  <p className="truncate text-xs text-body">
                    {agr.referenceNumber} &middot; {formatRwfLocalized(agr.lease.monthlyRent, locale)}
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <Button type="button" variant="outline" size="sm" onClick={() => window.print()} className="h-9 gap-1.5 rounded-none border-line px-3.5 text-xs font-semibold">
                  <Printer aria-hidden="true" className="size-3.5" />{t("printBtn")}
                </Button>
                <Button type="button" size="sm" onClick={() => setExpandedId(isOpen ? null : agr.id)} className="h-9 gap-1.5 rounded-none bg-brand px-4 text-xs font-semibold text-white hover:bg-brand/90">
                  {isOpen ? t("hideClauses") : t("viewClauses", { count: agr.articles.length })}
                  {isOpen ? <ChevronUp aria-hidden="true" className="size-3.5" /> : <ChevronDown aria-hidden="true" className="size-3.5" />}
                </Button>
              </div>
            </div>

            {isOpen && mapped ? (
              <div className="border-t border-line bg-zinc-50/40 p-3 sm:p-5 print:border-0 print:bg-white print:p-0">
                <AgreementDocumentView agreement={mapped} displayLanguage={displayLang} onLanguageChange={(lang) => setLangById((p) => ({ ...p, [agr.id]: lang }))} />
              </div>
            ) : null}

            {canReview ? (
              <div className="space-y-3 border-t border-line bg-white p-5 print:hidden">
                <p className="text-xs text-faint">{t("legalNameLabel")}: <strong className="text-ink">{agr.renter.name}</strong></p>
                <label className="flex cursor-pointer items-start gap-2.5">
                  <input type="checkbox" checked={Boolean(consentById[agr.id])} onChange={(e) => setConsentById((p) => ({ ...p, [agr.id]: e.target.checked }))} className="mt-0.5 size-4 shrink-0 rounded-none border-line accent-brand" />
                  <span className="text-xs leading-relaxed text-body">{t("consentStatement")}</span>
                </label>
                <textarea rows={2} value={noteById[agr.id] ?? ""} onChange={(e) => setNoteById((p) => ({ ...p, [agr.id]: e.target.value }))} placeholder={t("notePlaceholder")} className="w-full rounded-none border border-line bg-surface/30 p-2.5 text-sm text-ink" />
                <div className="flex flex-wrap justify-end gap-2">
                  <Button type="button" variant="outline" disabled={submitReview.isPending} onClick={() => void handleReview(agr.id, "REQUEST_CHANGES")} className="h-9 gap-1.5 rounded-none text-xs"><MessageSquare aria-hidden="true" className="size-3.5" />{t("requestChangesBtn")}</Button>
                  <Button type="button" disabled={!consentById[agr.id] || submitReview.isPending} onClick={() => void handleReview(agr.id, "APPROVE")} className="h-9 gap-1.5 rounded-none bg-brand text-xs text-white hover:bg-brand/90"><CheckCircle2 aria-hidden="true" className="size-3.5" />{t("approveBtn")}</Button>
                </div>
              </div>
            ) : null}
          </article>
        );
      })}
    </section>
  );
}
