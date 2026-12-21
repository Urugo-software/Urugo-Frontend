import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { AgreementReviewContainer } from "@/components/platform/agreements/AgreementReviewContainer";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("renter.documents.publicReview");
  return {
    title: t("metaTitle"),
    robots: { index: false, follow: false },
  };
}

export default function PublicAgreementReviewPage() {
  return (
    <main className="min-h-screen bg-surface/40 px-4 py-8 sm:px-6 sm:py-10">
      <AgreementReviewContainer />
    </main>
  );
}
