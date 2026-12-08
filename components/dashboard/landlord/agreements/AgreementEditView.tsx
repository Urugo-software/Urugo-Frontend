"use client";

import { useMemo } from "react";
import Link from "next/link";
import { FileText, Lock } from "lucide-react";
import toast from "react-hot-toast";
import { useTranslations } from "next-intl";
import { mapTemplateDtoToSavedTemplate } from "@/api/agreement-templates.api";
import { mapLeaseAgreementDtoToAgreement } from "@/api/lease-agreements.api";
import { EmptyStateBox } from "@/components/shared/EmptyStateBox";
import SectionLoading from "@/components/shared/SectionLoading";
import { useAgreementTemplates } from "@/hooks/query/agreement-templates.hooks";
import {
  useLandlordLeaseAgreement,
  useSendLandlordLeaseAgreementForReview,
  useUpdateLandlordLeaseAgreement,
} from "@/hooks/query/lease-agreements.hooks";
import type { Agreement } from "@/types/agreement.types";
import { extractApiErrorMessage } from "@/utils/rental-debt";
import { AGREEMENT_STATUS_KEYS } from "./AgreementStatusBadge";
import { AgreementEditor } from "./editor/AgreementEditor";
import { isAgreementEditable } from "./list/agreement-list.config";

export function AgreementEditView({ agreementId }: { agreementId: string }) {
  const t = useTranslations("landlord.agreements.detail");
  const tStatuses = useTranslations("landlord.agreements.statuses");
  const agreementQuery = useLandlordLeaseAgreement(agreementId);
  const templatesQuery = useAgreementTemplates();
  const updateAgreement = useUpdateLandlordLeaseAgreement();
  const sendForReview = useSendLandlordLeaseAgreementForReview();

  const savedTemplates = useMemo(
    () => (templatesQuery.data ?? []).map(mapTemplateDtoToSavedTemplate),
    [templatesQuery.data],
  );
  const agreement = useMemo(
    () => (agreementQuery.data ? mapLeaseAgreementDtoToAgreement(agreementQuery.data) : null),
    [agreementQuery.data],
  );

  if (agreementQuery.isLoading) {
    return <div className="p-8"><SectionLoading message={t("loadingAgreement")} /></div>;
  }

  if (agreementQuery.isError || !agreement) {
    return (
      <div className="p-6 sm:p-10">
        <EmptyStateBox
          icon={FileText}
          title={t("notFoundTitle")}
          description={t("editNotFoundDescription")}
          action={
            <Link href="/landlord/agreements" className="inline-flex h-9 items-center bg-ink px-4 text-xs font-semibold text-white hover:bg-black">
              {t("backToList")}
            </Link>
          }
        />
      </div>
    );
  }

  if (!isAgreementEditable(agreement.status)) {
    const statusLabel = tStatuses(AGREEMENT_STATUS_KEYS[agreement.status]);
    return (
      <div className="p-6 sm:p-10">
        <EmptyStateBox
          icon={Lock}
          title={t("lockedTitle")}
          description={t("lockedDescription", { ref: agreement.referenceNumber, status: statusLabel })}
          action={
            <Link href={`/landlord/agreements/${agreement.id}`} className="inline-flex h-9 items-center bg-ink px-4 text-xs font-semibold text-white hover:bg-black">
              {t("viewDetails")}
            </Link>
          }
        />
      </div>
    );
  }

  async function handleSave(updated: Agreement) {
    try {
      await updateAgreement.mutateAsync({ id: agreementId, payload: { language: updated.language, articles: updated.articles } });
      toast.success(t("toastSaved"));
    } catch (error) {
      toast.error(extractApiErrorMessage(error, t("saveFailed")));
    }
  }

  async function handleSend(updated: Agreement) {
    try {
      await updateAgreement.mutateAsync({ id: agreementId, payload: { language: updated.language, articles: updated.articles } });
      await sendForReview.mutateAsync(agreementId);
      toast.success(t("toastSentForReview"));
    } catch (error) {
      toast.error(extractApiErrorMessage(error, t("sendFailed")));
    }
  }

  return (
    <AgreementEditor
      initialAgreement={agreement}
      savedTemplates={savedTemplates}
      isSaving={updateAgreement.isPending || sendForReview.isPending}
      onSaveAgreement={(updated) => void handleSave(updated)}
      onConfirmAgreement={(updated) => void handleSend(updated)}
    />
  );
}
