"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { ModalDialog } from "@/components/shared/ModalDialog";
import { Button } from "@/components/ui/button";
import type { Agreement } from "@/types/agreement.types";

interface Props {
  agreement: Agreement;
  isOpen: boolean;
  isSubmitting?: boolean;
  onClose: () => void;
  onConfirmAndSend: () => void;
}

export function LandlordSignModal({
  agreement,
  isOpen,
  isSubmitting = false,
  onClose,
  onConfirmAndSend,
}: Props) {
  const t = useTranslations("landlord.agreements.preview.signModal");
  const tCommon = useTranslations("common");
  const [hasAgreed, setHasAgreed] = useState(false);

  const handleClose = () => {
    if (isSubmitting) return;
    setHasAgreed(false);
    onClose();
  };

  return (
    <ModalDialog
      open={isOpen}
      onClose={handleClose}
      title={t("title")}
      description={t("description", { ref: agreement.referenceNumber })}
      maxWidthClassName="max-w-lg"
    >
      <div className="space-y-5">
        <div className="space-y-1 border-b border-line pb-4">
          <p className="text-[13px] font-semibold uppercase tracking-wide text-faint">
            {t("fullLegalName")}
          </p>
          <p className="text-base font-bold text-ink">{agreement.landlord.name}</p>
        </div>

        <label className="flex cursor-pointer select-none items-start gap-3">
          <input
            type="checkbox"
            checked={hasAgreed}
            disabled={isSubmitting}
            onChange={(e) => setHasAgreed(e.target.checked)}
            className="mt-1 size-4 shrink-0 rounded-none border-line accent-[#1D4ED8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]"
          />
          <span className="text-sm leading-relaxed text-body">
            {t("attestation")}
          </span>
        </label>

        <p className="border-l-2 border-line pl-3 text-[13px] text-faint">
          {t("demoDisclaimer")}
        </p>

        <div className="flex justify-end gap-2 border-t border-line pt-4">
          <Button
            type="button"
            variant="outline"
            disabled={isSubmitting}
            onClick={handleClose}
            className="h-10 cursor-pointer rounded-none border-line px-4 text-sm font-medium"
          >
            {tCommon("actions.cancel")}
          </Button>
          <Button
            type="button"
            disabled={!hasAgreed || isSubmitting}
            onClick={onConfirmAndSend}
            className="h-10 cursor-pointer rounded-none bg-[#1D4ED8] px-5 text-sm font-semibold text-white hover:bg-[#1E40AF] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting ? t("submitting") : t("submit")}
          </Button>
        </div>
      </div>
    </ModalDialog>
  );
}
