"use client";

import { useState } from "react";
import { CheckCircle2, MessageSquare } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";

interface Props {
  renterLegalName: string;
  isSubmitting: boolean;
  errorMessage: string | null;
  onConfirm: () => void;
  onRequestChanges: (note: string) => void;
}

export function AgreementReviewDecisionBar({ renterLegalName, isSubmitting, errorMessage, onConfirm, onRequestChanges }: Props) {
  const t = useTranslations("renter.documents.publicReview");
  const [consentChecked, setConsentChecked] = useState(false);
  const [showChangesForm, setShowChangesForm] = useState(false);
  const [note, setNote] = useState("");
  const [noteError, setNoteError] = useState<string | null>(null);

  function handleSubmitChanges() {
    const trimmed = note.trim();
    if (trimmed.length < 5) {
      setNoteError(t("noteRequired"));
      return;
    }
    setNoteError(null);
    onRequestChanges(trimmed);
  }

  return (
    <section className="space-y-5 border border-line bg-white p-5 shadow-2xs sm:p-6 print:hidden">
      <div className="space-y-1">
        <p className="text-[13px] font-semibold uppercase tracking-wide text-faint">{t("legalNameLabel")}</p>
        <p className="text-base font-bold text-ink">{renterLegalName}</p>
      </div>

      <label className="flex cursor-pointer items-start gap-3">
        <input
          type="checkbox"
          checked={consentChecked}
          disabled={isSubmitting}
          onChange={(e) => setConsentChecked(e.target.checked)}
          className="mt-1 size-4 shrink-0 rounded-none border-line accent-[#1D4ED8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]"
        />
        <span className="text-sm leading-relaxed text-body">{t("consentStatement")}</span>
      </label>

      <p className="border-l-2 border-line pl-3 text-[13px] text-faint">{t("demoDisclaimer")}</p>
      {errorMessage ? <p role="alert" className="text-sm font-medium text-danger">{errorMessage}</p> : null}

      {showChangesForm ? (
        <div className="space-y-3 border-t border-line pt-4">
          <label htmlFor="agreement-change-note" className="block text-sm font-semibold text-ink">{t("changeNoteLabel")}</label>
          <textarea
            id="agreement-change-note"
            rows={3}
            value={note}
            disabled={isSubmitting}
            onChange={(e) => setNote(e.target.value)}
            placeholder={t("changeNotePlaceholder")}
            className="w-full border border-line bg-surface/40 p-3 text-sm text-ink focus:border-ink focus:bg-white focus:outline-none"
          />
          {noteError ? <p className="text-sm text-danger">{noteError}</p> : null}
          <div className="flex flex-wrap justify-end gap-2">
            <Button type="button" variant="outline" disabled={isSubmitting} onClick={() => { setShowChangesForm(false); setNoteError(null); }} className="h-10 rounded-none text-sm">
              {t("cancelChangesBtn")}
            </Button>
            <Button type="button" disabled={isSubmitting} onClick={handleSubmitChanges} className="h-10 gap-1.5 rounded-none bg-ink text-sm font-semibold text-white hover:bg-black">
              <MessageSquare aria-hidden="true" className="size-4" /><span>{t("submitChangesBtn")}</span>
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-line pt-4">
          <Button type="button" variant="outline" disabled={isSubmitting} onClick={() => setShowChangesForm(true)} className="h-10 gap-1.5 rounded-none text-sm font-semibold">
            <MessageSquare aria-hidden="true" className="size-4" /><span>{t("requestChangesBtn")}</span>
          </Button>
          <Button type="button" disabled={!consentChecked || isSubmitting} onClick={onConfirm} className="h-10 gap-1.5 rounded-none bg-[#1D4ED8] text-sm font-semibold text-white hover:bg-[#1E40AF]">
            <CheckCircle2 aria-hidden="true" className="size-4" /><span>{isSubmitting ? t("submittingBtn") : t("confirmAgreementBtn")}</span>
          </Button>
        </div>
      )}
    </section>
  );
}
