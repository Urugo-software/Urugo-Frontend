"use client";

import { useMemo } from "react";
import Link from "next/link";
import { FileText } from "lucide-react";
import { useTranslations } from "next-intl";
import { mapLeaseAgreementDtoToAgreement } from "@/api/lease-agreements.api";
import { EmptyStateBox } from "@/components/shared/EmptyStateBox";
import SectionLoading from "@/components/shared/SectionLoading";
import { useLandlordLeaseAgreement } from "@/hooks/query/lease-agreements.hooks";
import { AgreementPreviewContainer } from "./preview/AgreementPreviewContainer";

export function AgreementDetailView({ agreementId }: { agreementId: string }) {
  const t = useTranslations("landlord.agreements.detail");
  const query = useLandlordLeaseAgreement(agreementId);

  const agreement = useMemo(
    () => (query.data ? mapLeaseAgreementDtoToAgreement(query.data) : null),
    [query.data],
  );

  if (query.isLoading) {
    return <div className="p-8"><SectionLoading message={t("loadingAgreement")} /></div>;
  }

  if (query.isError || !agreement) {
    return (
      <EmptyStateBox
        icon={FileText}
        title={t("notFoundTitle")}
        description={t("notFoundDescription")}
        action={
          <Link
            href="/landlord/agreements"
            className="inline-flex h-9 items-center bg-ink px-4 text-xs font-semibold text-white hover:bg-black"
          >
            {t("backToList")}
          </Link>
        }
      />
    );
  }

  return (
    <AgreementPreviewContainer
      initialAgreement={agreement}
      leaseId={query.data?.leaseId}
      leaseStatus={query.data?.lease.status}
    />
  );
}
