import { getTranslations } from "next-intl/server";
import { TemplateEditView } from "@/components/dashboard/landlord/agreements/TemplateEditView";

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateMetadata() {
  const t = await getTranslations("landlord.pages.agreements");
  return { title: t("editFallbackTitle") };
}

export default async function AgreementTemplateEditPage({ params }: Props) {
  const { id } = await params;

  return (
    <main className="flex h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-white">
      <TemplateEditView templateId={id} />
    </main>
  );
}
