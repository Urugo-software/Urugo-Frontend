"use client";

import { useState } from "react";
import { CheckCircle2, MessageSquare } from "lucide-react";
import { useTranslations } from "next-intl";
import toast from "react-hot-toast";
import type { LeaseAgreementDto } from "@/api/lease-agreements.api";
import { Button } from "@/components/ui/button";
import { useSubmitRenterAgreementReview } from "@/hooks/query/lease-agreements.hooks";
import { extractApiErrorMessage } from "@/utils/rental-debt";

interface Props {
  agreement: LeaseAgreementDto;
  onReviewed?: () => void;
}

const REVIEWABLE_LEASE_STATUSES = new Set(["PENDING", "ACTIVE", "GRACE_PERIOD"]);

export function LeaseAgreementReviewActions({ agreement, onReviewed }: Props) {
  const t = useTranslations("renter.documents.agreements");
  const submitReview = useSubmitRenterAgreementReview();
  const [note, setNote] = useState("");

  const canReview =
    (agreement.status === "SENT_FOR_REVIEW" ||
      agreement.status === "CHANGES_REQUESTED") &&
    REVIEWABLE_LEASE_STATUSES.has(agreement.lease.status);

  if (!canReview) return null;

  const handleReview = async (decision: "APPROVE" | "REQUEST_CHANGES") => {
    const trimmed = note.trim();
    if (decision === "REQUEST_CHANGES" && trimmed.length < 5) {
      toast.error(t("noteRequired"));
      return;
    }

    try {
      await submitReview.mutateAsync({
        id: agreement.id,
        payload: { decision, ...(trimmed ? { note: trimmed } : {}) },
      });
      toast.success(
        decision === "APPROVE" ? t("toastApproved") : t("toastChangesRequested"),
      );
      setNote("");
      onReviewed?.();
    } catch (error) {
      toast.error(extractApiErrorMessage(error, t("reviewFailed")));
    }
  };

  return (
    <div className="space-y-2.5 border-t border-line pt-4">
      <textarea
        rows={2}
        maxLength={2000}
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder={t("notePlaceholder")}
        className="w-full border border-line bg-surface/30 p-2.5 text-sm text-ink"
      />
      <div className="flex flex-wrap justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          disabled={submitReview.isPending}
          onClick={() => void handleReview("REQUEST_CHANGES")}
          className="h-8.5 cursor-pointer gap-1.5 rounded-none text-sm"
        >
          <MessageSquare aria-hidden="true" className="size-3.5" />
          <span>{t("requestChangesBtn")}</span>
        </Button>
        <Button
          type="button"
          disabled={submitReview.isPending}
          onClick={() => void handleReview("APPROVE")}
          className="h-8.5 cursor-pointer gap-1.5 rounded-none bg-ink text-sm text-white hover:bg-black"
        >
          <CheckCircle2 aria-hidden="true" className="size-3.5" />
          <span>{t("approveBtn")}</span>
        </Button>
      </div>
    </div>
  );
}
