"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import SectionError from "@/components/shared/SectionError";
import SectionLoading from "@/components/shared/SectionLoading";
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
  const receipts = useMemo(() => {
    const query = search.trim().toLowerCase();
    return (paymentsQuery.data?.payments ?? []).filter((payment) => {
      if (!payment.receiptUrl) return false;
      if (!query) return true;

      return `${payment.id} ${payment.paymentType} ${payment.amount}`
        .toLowerCase()
        .includes(query);
    });
  }, [paymentsQuery.data?.payments, search]);

  if (paymentsQuery.isLoading) {
    return <SectionLoading message={t("loading")} />;
  }
  if (paymentsQuery.isError) {
    return (
      <SectionError
        message={t("loadError")}
        onRetry={() => void paymentsQuery.refetch()}
      />
    );
  }

  const pagination = paymentsQuery.data?.pagination;
  return (
    <div className="min-h-0 flex-1 space-y-6 overflow-y-auto bg-surface/30 p-4 pb-16 sm:p-8 sm:pb-20 md:p-10 md:pb-24">
      <header>
        <h2 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
          {t("title")}
        </h2>
        <p className="mt-1 text-sm text-body">{t("subtitle")}</p>
      </header>

      <RenterDocumentFilters
        category={category}
        onCategoryChange={(value) => {
          setCategory(value);
          setPage(1);
        }}
        onSearchChange={(value) => {
          setSearch(value);
          setPage(1);
        }}
        search={search}
      />

      {category !== "Payment Receipt" ? (
        <RenterAgreementReviewSection />
      ) : null}

      {category !== "Lease Agreement" ? (
        <section className="space-y-3" aria-label={t("categories.paymentReceipt")}>
          {receipts.length > 0 ? (
            receipts.map((payment) => (
              <RenterReceiptCard key={payment.id} payment={payment} />
            ))
          ) : (
            <p className="border border-line bg-white p-6 text-sm text-body">
              {t("emptyDescription")}
            </p>
          )}
          {pagination && pagination.pages > 1 && !search ? (
            <RenterDocumentsPagination
              labels={{
                next: tp("nextPage"),
                pageOf: tp("pageOf", {
                  page: pagination.page,
                  pages: pagination.pages,
                }),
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
    </div>
  );
}
