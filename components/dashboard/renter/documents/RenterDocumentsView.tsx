"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import SectionError from "@/components/shared/SectionError";
import SectionLoading from "@/components/shared/SectionLoading";
import { useRenterLeaseAgreements } from "@/hooks/query/lease-agreements.hooks";
import { useRenterPaymentsQuery } from "@/hooks/query/renter-payments.hooks";
import { RenterAgreementReviewSection } from "./RenterAgreementReviewSection";
import { RenterDocumentFilters, type DocumentCategory } from "./RenterDocumentFilters";
import { RenterDocumentsPagination } from "./RenterDocumentsPagination";
import { RenterReceiptCard } from "./RenterReceiptCard";

export function RenterDocumentsView() {
  const t = useTranslations("renter.documents");
  const tp = useTranslations("renter.payments.live");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<DocumentCategory>("All");
  const [page, setPage] = useState(1);

  const paymentsQuery = useRenterPaymentsQuery(page);
  const agreementsQuery = useRenterLeaseAgreements();

  const queryText = search.trim().toLowerCase();
  const hasAgreements = useMemo(
    () =>
      (agreementsQuery.data ?? []).some((agr) => {
        if (!queryText) return true;
        return `${agr.referenceNumber} ${agr.lease.property.title} ${agr.landlord.name}`
          .toLowerCase()
          .includes(queryText);
      }),
    [agreementsQuery.data, queryText],
  );

  const receipts = useMemo(
    () =>
      (paymentsQuery.data?.payments ?? []).filter((payment) => {
        if (!payment.receiptUrl) return false;
        if (!queryText) return true;
        return `${payment.id} ${payment.paymentType} ${payment.amount}`
          .toLowerCase()
          .includes(queryText);
      }),
    [paymentsQuery.data?.payments, queryText],
  );

  if (paymentsQuery.isLoading || agreementsQuery.isLoading) {
    return <SectionLoading message={t("loading")} />;
  }
  if (paymentsQuery.isError) {
    return <SectionError message={t("loadError")} onRetry={() => void paymentsQuery.refetch()} />;
  }

  const pagination = paymentsQuery.data?.pagination;
  const showAgreements = category !== "Payment Receipt";
  const showReceipts = category !== "Lease Agreement" && receipts.length > 0;
  const showEmpty =
    (category === "All" && !hasAgreements && receipts.length === 0) ||
    (category === "Lease Agreement" && !hasAgreements) ||
    (category === "Payment Receipt" && receipts.length === 0);

  return (
    <div className="min-h-0 flex-1 space-y-5 overflow-y-auto bg-surface/30 p-4 pb-16 sm:p-8 md:p-10">
      <header className="space-y-1">
        <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">{t("title")}</h2>
        <p className="text-sm text-body">{t("subtitle")}</p>
      </header>

      <RenterDocumentFilters
        category={category}
        onCategoryChange={(value) => { setCategory(value); setPage(1); }}
        onSearchChange={(value) => { setSearch(value); setPage(1); }}
        search={search}
      />

      {showAgreements ? <RenterAgreementReviewSection search={queryText} /> : null}

      {showReceipts ? (
        <section className="space-y-3" aria-label={t("categories.paymentReceipt")}>
          {receipts.map((payment) => (
            <RenterReceiptCard key={payment.id} payment={payment} />
          ))}
          {pagination && pagination.pages > 1 && !queryText ? (
            <RenterDocumentsPagination
              labels={{
                next: tp("nextPage"),
                pageOf: tp("pageOf", { page: pagination.page, pages: pagination.pages }),
                pagination: t("paginationAria"),
                previous: tp("previousPage"),
              }}
              onPageChange={setPage}
              page={page}
              pages={pagination.pages}
            />
          ) : null}
        </section>
      ) : null}

      {showEmpty ? (
        <p className="border border-line bg-white p-6 text-sm text-body">{t("emptyDescription")}</p>
      ) : null}
    </div>
  );
}
