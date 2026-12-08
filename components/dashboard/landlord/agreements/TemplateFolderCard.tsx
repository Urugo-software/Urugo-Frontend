import Link from "next/link";
import { Folder, Pencil, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import type { AgreementTemplateDto } from "@/api/agreement-templates.api";

interface TemplateFolderCardProps {
  template: AgreementTemplateDto;
  isDeleting: boolean;
  onDelete: (id: string) => void;
}

export function TemplateFolderCard({
  template,
  isDeleting,
  onDelete,
}: TemplateFolderCardProps) {
  const t = useTranslations("landlord.agreements.templates");
  const editHref = `/landlord/agreements/templates/${encodeURIComponent(template.id)}/edit`;

  return (
    <article className="group relative flex flex-col pt-4">
      {/* Stacked folder tab (top-left) */}
      <div className="pointer-events-none absolute left-0 top-0 z-10 flex h-5 items-center gap-1.5 border border-b-0 border-line bg-surface px-2.5 transition-colors group-hover:border-ink/40 group-hover:bg-surface">
        <Folder aria-hidden="true" className="size-3 text-faint group-hover:text-ink" />
        <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-body">
          {template.language}
        </span>
      </div>

      {/* Back stacked paper sheets peeking out */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-3 top-1.5 h-3 border border-b-0 border-line/70 bg-surface/60 transition-transform duration-200 group-hover:-translate-y-0.5"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-1.5 top-2.5 h-2.5 border border-b-0 border-line bg-white transition-transform duration-200 group-hover:-translate-y-1"
      />

      {/* Front folder cover */}
      <div className="relative z-10 flex flex-1 flex-col justify-between gap-3 border border-line bg-white p-3.5 shadow-2xs transition-all duration-200 group-hover:border-ink/40 group-hover:shadow-xs">
        <Link href={editHref} className="block min-w-0 space-y-1 focus-visible:outline-none">
          <h3 className="truncate text-[13px] font-bold text-ink group-hover:underline">
            {template.name}
          </h3>
          <p className="line-clamp-1 text-[11.5px] text-faint">
            {template.description || t("articlesCount", { count: template.articles.length })}
          </p>
        </Link>

        <div className="flex items-center justify-between border-t border-line/70 pt-2.5 text-[11.5px]">
          <span className="font-mono text-[11px] text-faint">
            {t("articlesCount", { count: template.articles.length })}
          </span>
          <div className="flex items-center gap-2">
            <Link
              href={editHref}
              aria-label={`${t("editBtn")} ${template.name}`}
              className="inline-flex items-center gap-1 font-semibold text-ink transition-colors hover:text-brand-blue"
            >
              <Pencil aria-hidden="true" className="size-3" />
              <span>{t("editBtn")}</span>
            </Link>
            <button
              type="button"
              disabled={isDeleting}
              onClick={() => onDelete(template.id)}
              aria-label={t("deleteBtn")}
              className="cursor-pointer p-0.5 text-faint transition-colors hover:text-rose-700 disabled:opacity-50"
            >
              <Trash2 aria-hidden="true" className="size-3.5" />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
