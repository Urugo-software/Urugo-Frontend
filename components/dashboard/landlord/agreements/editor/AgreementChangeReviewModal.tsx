"use client";

import {
  ArrowUpDown,
  Languages,
  Pencil,
  Plus,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { ModalDialog } from "@/components/shared/ModalDialog";
import type { AgreementArticle, AgreementLanguage } from "@/types/agreement.types";
import type { AgreementArticleChanges } from "@/utils/agreement-utils";

interface Props {
  isOpen: boolean;
  referenceNumber: string;
  action: "save" | "send";
  changes: AgreementArticleChanges;
  languageChanged: boolean;
  previousLanguage: AgreementLanguage;
  currentLanguage: AgreementLanguage;
  onClose: () => void;
  onConfirm: () => void;
}

interface ChangeGroupProps {
  title: string;
  articles: AgreementArticle[];
  icon: LucideIcon;
  toneClassName: string;
}

function ChangeGroup({ title, articles, icon: Icon, toneClassName }: ChangeGroupProps) {
  const t = useTranslations("landlord.agreements.editor.reviewModal");

  if (articles.length === 0) return null;

  return (
    <section className="space-y-2">
      <h3 className={`flex items-center gap-1.5 font-semibold ${toneClassName}`}>
        <Icon className="size-3.5" />
        <span>{title}</span>
      </h3>
      <ul className="space-y-1.5 border border-line bg-surface/20 p-3">
        {articles.map((article) => (
          <li key={article.id} className="text-[12.5px] text-body">
            {t("articleItem", {
              number: article.number,
              title: article.title || t("untitledArticle"),
            })}
          </li>
        ))}
      </ul>
    </section>
  );
}

export function AgreementChangeReviewModal({
  isOpen,
  referenceNumber,
  action,
  changes,
  languageChanged,
  previousLanguage,
  currentLanguage,
  onClose,
  onConfirm,
}: Props) {
  const t = useTranslations("landlord.agreements.editor.reviewModal");
  const tLangs = useTranslations("landlord.agreements.languageNames");
  const hasReviewableChanges = changes.hasChanges || languageChanged;

  return (
    <ModalDialog
      open={isOpen}
      onClose={onClose}
      title={t("title")}
      description={t(
        action === "send" ? "descriptionSend" : "description",
        { ref: referenceNumber },
      )}
      maxWidthClassName="max-w-2xl"
      footer={
        <>
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="h-8.5 cursor-pointer rounded-none border-line px-4 text-xs"
          >
            {t("cancel")}
          </Button>
          <Button
            type="button"
            onClick={onConfirm}
            className="h-8.5 cursor-pointer rounded-none bg-ink px-4 text-xs font-semibold text-white hover:bg-black"
          >
            {action === "send" ? t("sendConfirm") : t("saveConfirm")}
          </Button>
        </>
      }
    >
      <div className="max-h-[60vh] space-y-4 overflow-y-auto pr-1 text-[12.5px]">
        <div className="flex items-start gap-2 border border-line bg-surface/30 p-3 text-body">
          <ShieldCheck className="mt-0.5 size-4 shrink-0 text-success" />
          <p>{t("immutabilityNote")}</p>
        </div>

        {!hasReviewableChanges && (
          <p className="border border-line bg-surface/20 p-3 italic text-faint">
            {t("noChanges")}
          </p>
        )}

        {languageChanged && (
          <p className="flex items-center gap-1.5 border border-line bg-surface/20 p-3 text-body">
            <Languages className="size-3.5 shrink-0 text-faint" />
            <span>
              {t("languageChanged", {
                from: tLangs(previousLanguage),
                to: tLangs(currentLanguage),
              })}
            </span>
          </p>
        )}

        {changes.reordered && (
          <p className="flex items-center gap-1.5 border border-line bg-surface/20 p-3 text-body">
            <ArrowUpDown className="size-3.5 shrink-0 text-faint" />
            <span>{t("reordered")}</span>
          </p>
        )}

        <ChangeGroup
          title={t("addedTitle", { count: changes.added.length })}
          articles={changes.added}
          icon={Plus}
          toneClassName="text-success"
        />
        <ChangeGroup
          title={t("editedTitle", { count: changes.edited.length })}
          articles={changes.edited}
          icon={Pencil}
          toneClassName="text-amber-800"
        />
        <ChangeGroup
          title={t("removedTitle", { count: changes.removed.length })}
          articles={changes.removed}
          icon={Trash2}
          toneClassName="text-red-700"
        />
      </div>
    </ModalDialog>
  );
}
