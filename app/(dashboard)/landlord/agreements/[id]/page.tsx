import { getTranslations } from "next-intl/server";
import { AgreementDetailView } from "@/components/dashboard/landlord/agreements/AgreementDetailView";

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateMetadata() {
  const t = await getTranslations("landlord.pages.agreements");

  return {
    title: t("detailFallbackTitle"),
    description: t("detailFallbackDescription"),
  };
}

export default async function AgreementDetailPage({ params }: Props) {
  const { id } = await params;

  return (
    <main className="flex flex-1 flex-col min-h-0 min-w-0 overflow-hidden bg-white h-full text-[12.5px] print:block print:h-auto print:overflow-visible print:p-0">
      <div className="min-h-0 flex-1 overflow-y-auto p-4 pb-16 sm:p-8 sm:pb-20 md:p-10 md:pb-24 space-y-6 print:block print:h-auto print:overflow-visible print:p-0 print:m-0">
        <AgreementDetailView agreementId={id} />
      </div>
    </main>
  );
}
