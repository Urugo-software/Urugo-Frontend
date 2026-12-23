"use client";

import { useEffect, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, Printer } from "lucide-react";
import { useTranslations } from "next-intl";
import { AgreementDocumentView } from "@/components/dashboard/landlord/agreements/preview/AgreementDocumentView";
import SectionLoading from "@/components/shared/SectionLoading";
import { Button } from "@/components/ui/button";
import {
  getPublicAgreementReview,
  respondPublicAgreementReview,
  type PublicAgreementReviewDto,
} from "@/lib/api/lease-agreements.api";
import { mapPublicReviewDtoToAgreement, parseAgreementReviewFragment } from "@/utils/agreement-review-link";
import { AgreementReviewDecisionBar } from "./AgreementReviewDecisionBar";

type ReviewState =
  | { kind: "loading" }
  | { kind: "error"; message: string }
  | { kind: "ready"; dto: PublicAgreementReviewDto }
  | { kind: "completed"; outcome: "CONFIRMED_BY_BOTH" | "CHANGES_REQUESTED"; referenceNumber: string };

export function AgreementReviewContainer() {
  const t = useTranslations("renter.documents.publicReview");
  const credentialsRef = useRef<{ agreementId: string; token: string } | null>(null);
  const [state, setState] = useState<ReviewState>({ kind: "loading" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const parsed =
      parseAgreementReviewFragment(window.location.hash) ??
      credentialsRef.current;
    if (window.location.hash) {
      window.history.replaceState(null, "", window.location.pathname);
    }
    if (!parsed) {
      queueMicrotask(() => { if (active) setState({ kind: "error", message: t("invalidLink") }); });
      return () => { active = false; };
    }
    credentialsRef.current = parsed;
    getPublicAgreementReview(parsed.agreementId, parsed.token)
      .then((dto) => { if (active) setState({ kind: "ready", dto }); })
      .catch((err: unknown) => {
        if (active) setState({ kind: "error", message: err instanceof Error && err.message ? err.message : t("unavailableLink") });
      });
    return () => { active = false; };
  }, [t]);

  async function submitDecision(payload: { decision: "CONFIRM"; consentAccepted: true } | { decision: "REQUEST_CHANGES"; note: string }) {
    const creds = credentialsRef.current;
    if (!creds || isSubmitting) return;
    setActionError(null);
    setIsSubmitting(true);
    try {
      const res = await respondPublicAgreementReview(creds.agreementId, creds.token, payload);
      setState({ kind: "completed", outcome: res.status, referenceNumber: res.referenceNumber });
    } catch (err: unknown) {
      setActionError(err instanceof Error && err.message ? err.message : t("submitError"));
    } finally {
      setIsSubmitting(false);
    }
  }

  if (state.kind === "loading") return <SectionLoading message={t("loading")} />;

  if (state.kind === "error") {
    return (
      <div className="mx-auto max-w-lg border border-line bg-white p-8 text-center shadow-2xs">
        <AlertCircle aria-hidden="true" className="mx-auto size-8 text-danger" />
        <h1 className="mt-4 text-lg font-bold text-ink">{t("errorTitle")}</h1>
        <p className="mt-2 text-sm leading-relaxed text-body">{state.message}</p>
      </div>
    );
  }

  if (state.kind === "completed") {
    const confirmed = state.outcome === "CONFIRMED_BY_BOTH";
    return (
      <div className="mx-auto max-w-lg border border-line bg-white p-8 text-center shadow-2xs">
        <CheckCircle2 aria-hidden="true" className="mx-auto size-8 text-success" />
        <h1 className="mt-4 text-lg font-bold text-ink">{confirmed ? t("confirmedTitle") : t("changesRequestedTitle")}</h1>
        <p className="mt-2 text-sm leading-relaxed text-body">
          {confirmed ? t("confirmedDesc", { ref: state.referenceNumber }) : t("changesRequestedDesc", { ref: state.referenceNumber })}
        </p>
        <p className="mt-4 text-[13px] text-faint">{t("demoDisclaimer")}</p>
      </div>
    );
  }

  const agreement = mapPublicReviewDtoToAgreement(state.dto);
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-white px-5 py-4 shadow-2xs print:hidden">
        <div>
          <h1 className="text-lg font-bold text-ink">{t("heading")}</h1>
          <p className="text-sm text-body">{state.dto.property.title}</p>
        </div>
        <Button type="button" variant="outline" onClick={() => window.print()} className="h-9 gap-1.5 rounded-none text-[13px] font-semibold">
          <Printer aria-hidden="true" className="size-4" /><span>{t("printBtn")}</span>
        </Button>
      </header>
      <AgreementDocumentView agreement={agreement} displayLanguage={state.dto.language} hideToolbar />
      {state.dto.status === "SENT_FOR_REVIEW" ? (
        <AgreementReviewDecisionBar
          renterLegalName={state.dto.renterLegalName}
          isSubmitting={isSubmitting}
          errorMessage={actionError}
          onConfirm={() => void submitDecision({ decision: "CONFIRM", consentAccepted: true })}
          onRequestChanges={(note) => void submitDecision({ decision: "REQUEST_CHANGES", note })}
        />
      ) : null}
    </div>
  );
}
