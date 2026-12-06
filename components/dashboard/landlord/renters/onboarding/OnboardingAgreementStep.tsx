import { useState } from "react";
import { ArrowLeft, ArrowRight, FileText, Info, Pencil } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import type { AgreementLanguage } from "@/types/agreement.types";
import type { RenderedAgreementArticle } from "@/utils/tenancy-onboarding";

interface OnboardingAgreementStepProps {
  language: AgreementLanguage;
  articles: RenderedAgreementArticle[];
  hasSecurityDepositClause: boolean;
  isOpenEnded: boolean;
  onChangeLanguage: (lang: AgreementLanguage) => void;
  onEditArticle: (articleId: string, content: string) => void;
  onBack: () => void;
  onContinue: () => void;
}

export function OnboardingAgreementStep({
  language,
  articles,
  hasSecurityDepositClause,
  isOpenEnded,
  onChangeLanguage,
  onEditArticle,
  onBack,
  onContinue,
}: OnboardingAgreementStepProps) {
  const t = useTranslations("landlord.renters.onboarding.agreementStep");
  const [editingId, setEditingId] = useState<string | null>(null);

  return (
    <div className="space-y-6 text-xs">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h2 className="text-lg font-bold text-ink">{t("title")}</h2>
          <p className="text-sm text-body">{t("subtitle")}</p>
        </div>
        <div role="group" aria-label={t("languageLabel")} className="flex border border-line">
          {(["en", "rw"] as AgreementLanguage[]).map((lang) => (
            <button
              key={lang}
              type="button"
              aria-pressed={language === lang}
              onClick={() => onChangeLanguage(lang)}
              className={`px-3 py-1.5 text-xs font-semibold uppercase ${
                language === lang ? "bg-ink text-white" : "bg-white text-body hover:bg-surface"
              }`}
            >
              {lang === "en" ? "English" : "Kinyarwanda"}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <span className="border border-line bg-surface px-2.5 py-1 font-medium text-ink">
          {isOpenEnded ? t("badgeOpenEnded") : t("badgeFixedTerm")}
        </span>
        <span className="border border-line bg-surface px-2.5 py-1 font-medium text-ink">
          {hasSecurityDepositClause ? t("badgeDepositIncluded") : t("badgeDepositOmitted")}
        </span>
      </div>

      <div className="flex items-start gap-2.5 border border-amber-200 bg-amber-50/60 p-3.5 text-xs text-amber-950">
        <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-amber-700" />
        <p>{t("risaNotice")}</p>
      </div>

      <div className="max-h-96 space-y-4 overflow-y-auto border border-line bg-white p-5">
        {articles.map((article) => (
          <article key={article.id} className="space-y-2 border-b border-line pb-4 last:border-0 last:pb-0">
            <div className="flex items-center justify-between gap-2">
              <h3 className="inline-flex items-center gap-1.5 text-sm font-bold text-ink">
                <FileText aria-hidden="true" className="size-3.5 text-faint" />
                <span>{article.number}. {article.title}</span>
              </h3>
              <button
                type="button"
                onClick={() => setEditingId(editingId === article.id ? null : article.id)}
                className="inline-flex items-center gap-1 font-semibold text-brand-blue hover:underline"
              >
                <Pencil aria-hidden="true" className="size-3" />
                <span>{editingId === article.id ? t("doneEditing") : t("editArticle")}</span>
              </button>
            </div>
            {editingId === article.id ? (
              <textarea
                rows={4}
                value={article.content}
                onChange={(e) => onEditArticle(article.id, e.target.value)}
                className="w-full border border-line bg-surface/30 p-2.5 text-xs leading-relaxed text-ink"
              />
            ) : (
              <p className="whitespace-pre-line text-xs leading-relaxed text-body">{article.content}</p>
            )}
          </article>
        ))}
      </div>

      <div className="flex items-center justify-between border-t border-line pt-5">
        <Button type="button" variant="outline" onClick={onBack} className="h-9 gap-1.5 rounded-none text-xs">
          <ArrowLeft aria-hidden="true" className="size-3.5" />
          <span>{t("back")}</span>
        </Button>
        <Button type="button" onClick={onContinue} className="h-9 gap-1.5 rounded-none bg-ink px-4 text-xs font-semibold text-white hover:bg-black">
          <span>{t("continueBtn")}</span>
          <ArrowRight aria-hidden="true" className="size-3.5" />
        </Button>
      </div>
    </div>
  );
}
