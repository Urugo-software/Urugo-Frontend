"use client";

import { useMemo } from "react";
import Link from "next/link";
import { FileText } from "lucide-react";
import toast from "react-hot-toast";
import { useTranslations } from "next-intl";
import { mapTemplateDtoToSavedTemplate } from "@/api/agreement-templates.api";
import { EmptyStateBox } from "@/components/shared/EmptyStateBox";
import SectionLoading from "@/components/shared/SectionLoading";
import {
  useAgreementTemplate,
  useAgreementTemplates,
  useUpdateAgreementTemplate,
} from "@/hooks/query/agreement-templates.hooks";
import type { Agreement } from "@/types/agreement.types";
import { extractApiErrorMessage } from "@/utils/rental-debt";
import { AgreementEditor } from "./editor/AgreementEditor";

export function TemplateEditView({ templateId }: { templateId: string }) {
  const t = useTranslations("landlord.agreements.templates");
  const templateQuery = useAgreementTemplate(templateId);
  const allTemplatesQuery = useAgreementTemplates();
  const updateTemplate = useUpdateAgreementTemplate();

  const savedTemplates = useMemo(
    () => (allTemplatesQuery.data ?? []).map(mapTemplateDtoToSavedTemplate),
    [allTemplatesQuery.data],
  );

  const templateAgreement = useMemo<Agreement | null>(() => {
    const tpl = templateQuery.data;
    if (!tpl) return null;
    return {
      id: tpl.id,
      referenceNumber: tpl.name,
      landlord: { name: "", phone: "", nationalId: "", email: "" },
      renter: { name: "", phone: "", nationalId: "", email: "" },
      property: { id: "", name: "", unitNumber: "", address: "", district: "", propertyType: "RESIDENTIAL" },
      financials: {
        monthlyRentRwf: 0,
        paymentDueDay: 1,
        advanceMonths: 1,
        totalAdvanceRwf: 0,
        securityDepositRwf: 0,
        totalInitialAmountRwf: 0,
        currency: "RWF",
      },
      tenancyStartDate: "",
      commencementType: "fixed_date",
      language: tpl.language,
      status: "Draft",
      version: 1,
      createdAt: tpl.createdAt,
      updatedAt: tpl.updatedAt,
      articles: tpl.articles,
    };
  }, [templateQuery.data]);

  if (templateQuery.isLoading) {
    return <div className="p-8"><SectionLoading message={t("loading")} /></div>;
  }

  if (templateQuery.isError || !templateAgreement || !templateQuery.data) {
    return (
      <div className="p-6 sm:p-10">
        <EmptyStateBox
          icon={FileText}
          title={t("notFoundTitle")}
          description={t("notFoundDesc")}
          action={
            <Link href="/landlord/agreements" className="inline-flex h-9 items-center bg-ink px-4 text-xs font-semibold text-white hover:bg-black">
              {t("backToAgreements")}
            </Link>
          }
        />
      </div>
    );
  }

  async function handleSaveTemplate(updated: Agreement) {
    try {
      await updateTemplate.mutateAsync({
        id: templateId,
        payload: { language: updated.language, articles: updated.articles },
      });
      toast.success(t("toastSaved"));
    } catch (error) {
      toast.error(extractApiErrorMessage(error, t("saveFailed")));
    }
  }

  return (
    <AgreementEditor
      initialAgreement={templateAgreement}
      mode="template"
      editorTitle={templateQuery.data.name}
      savedTemplates={savedTemplates}
      isSaving={updateTemplate.isPending}
      onSaveAgreement={(updated) => void handleSaveTemplate(updated)}
    />
  );
}
