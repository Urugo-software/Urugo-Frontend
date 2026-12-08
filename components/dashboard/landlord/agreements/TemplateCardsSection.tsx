import { Plus } from "lucide-react";
import toast from "react-hot-toast";
import { useTranslations } from "next-intl";
import {
  useAgreementTemplates,
  useDeleteAgreementTemplate,
} from "@/hooks/query/agreement-templates.hooks";
import { extractApiErrorMessage } from "@/utils/rental-debt";
import { TemplateFolderCard } from "./TemplateFolderCard";

interface TemplateCardsSectionProps {
  onCreateTemplate: () => void;
}

export function TemplateCardsSection({ onCreateTemplate }: TemplateCardsSectionProps) {
  const t = useTranslations("landlord.agreements.templates");
  const query = useAgreementTemplates();
  const deleteTemplate = useDeleteAgreementTemplate();
  const templates = query.data ?? [];

  async function handleDelete(id: string) {
    try {
      await deleteTemplate.mutateAsync(id);
      toast.success(t("toastDeleted"));
    } catch (error) {
      toast.error(extractApiErrorMessage(error, t("deleteFailed")));
    }
  }

  return (
    <section className="space-y-3.5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div className="flex items-baseline gap-2.5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-faint">
            {t("sectionTitle")}
          </h2>
          {!query.isLoading && (
            <span className="font-mono text-[11px] text-faint">({templates.length})</span>
          )}
        </div>
        <button
          type="button"
          onClick={onCreateTemplate}
          className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-ink transition-colors hover:underline"
        >
          <Plus aria-hidden="true" className="size-3.5" />
          <span>{t("prepareAction")}</span>
        </button>
      </div>

      {query.isLoading ? (
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {[0, 1, 2].map((idx) => (
            <div key={idx} className="h-28 animate-pulse border border-line bg-surface/50" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {templates.map((tpl) => (
            <TemplateFolderCard
              key={tpl.id}
              template={tpl}
              isDeleting={deleteTemplate.isPending}
              onDelete={(id) => void handleDelete(id)}
            />
          ))}

          <button
            type="button"
            onClick={onCreateTemplate}
            className="group relative mt-4 flex min-h-24 cursor-pointer flex-col items-center justify-center gap-1.5 border border-dashed border-line bg-surface/20 p-3.5 text-center transition-colors hover:border-ink/50 hover:bg-surface/50"
          >
            <span className="inline-flex size-7 items-center justify-center border border-line bg-white text-faint transition-colors group-hover:border-ink group-hover:text-ink">
              <Plus aria-hidden="true" className="size-3.5" />
            </span>
            <span className="text-xs font-semibold text-body group-hover:text-ink">
              {t("prepareAction")}
            </span>
          </button>
        </div>
      )}
    </section>
  );
}
