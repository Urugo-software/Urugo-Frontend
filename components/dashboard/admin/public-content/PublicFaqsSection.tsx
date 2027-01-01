"use client";

import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import type {
  ApiPublicFaq,
  PublicFaqAudience,
} from "@/lib/api/admin-public-content.api";
import { normalizeFaqAudience } from "./validation";

export { normalizeFaqAudience };

interface PublicFaqsSectionProps {
  faqs: ApiPublicFaq[];
  canManage: boolean;
  deletingId: string | null;
  onAdd: () => void;
  onEdit: (faq: ApiPublicFaq) => void;
  onRemove: (id: string) => void;
}

type AudienceFilterValue = "ALL_AUDIENCES" | PublicFaqAudience;

const AUDIENCE_FILTERS: AudienceFilterValue[] = [
  "ALL_AUDIENCES",
  "ALL",
  "HOME_SEEKER",
  "LANDLORD",
  "RENTER",
];

function audienceLabelKey(audience: PublicFaqAudience): string {
  if (audience === "ALL") return "audienceTargetAll";
  if (audience === "HOME_SEEKER") return "audienceHomeSeeker";
  if (audience === "LANDLORD") return "audienceLandlord";
  return "audienceRenter";
}

function getAdminDisplayQuestion(faq: ApiPublicFaq): string {
  return (
    faq.translations?.en?.question?.trim() ||
    faq.translations?.rw?.question?.trim() ||
    faq.question ||
    "—"
  );
}

function getAdminDisplayAnswer(faq: ApiPublicFaq): string {
  return (
    faq.translations?.en?.answer?.trim() ||
    faq.translations?.rw?.answer?.trim() ||
    faq.answer ||
    ""
  );
}

export function PublicFaqsSection({
  faqs,
  canManage,
  deletingId,
  onAdd,
  onEdit,
  onRemove,
}: PublicFaqsSectionProps) {
  const t = useTranslations("admin.publicContent");
  const tActions = useTranslations("common.actions");
  const [filter, setFilter] = useState<AudienceFilterValue>("ALL_AUDIENCES");

  const visibleFaqs =
    filter === "ALL_AUDIENCES"
      ? faqs
      : faqs.filter((f) => normalizeFaqAudience(f.audience) === filter);

  return (
    <section className="space-y-4 border border-line bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
        <div className="space-y-0.5">
          <h3 className="text-[13px] font-bold text-ink">{t("faqsTitle")}</h3>
          <p className="text-xs text-body">{t("faqsDesc")}</p>
        </div>
        {canManage ? (
          <Button
            type="button"
            variant="outline"
            onClick={onAdd}
            className="h-8 rounded-none border-ink bg-white px-3 text-xs font-semibold text-ink transition-colors hover:bg-ink hover:text-white"
          >
            <Plus aria-hidden="true" className="mr-1 size-3.5" />
            {t("addFaq")}
          </Button>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center gap-2 border-b border-line pb-3">
        {AUDIENCE_FILTERS.map((aud) => {
          const active = filter === aud;
          const count =
            aud === "ALL_AUDIENCES"
              ? faqs.length
              : faqs.filter((f) => normalizeFaqAudience(f.audience) === aud)
                  .length;
          const label =
            aud === "ALL_AUDIENCES"
              ? t("audienceFilterAll")
              : t(audienceLabelKey(aud));
          return (
            <button
              key={aud}
              type="button"
              onClick={() => setFilter(aud)}
              className={`cursor-pointer border-b-2 px-2 pb-1 text-xs font-semibold transition-colors ${
                active
                  ? "border-ink text-ink"
                  : "border-transparent text-body hover:text-ink"
              }`}
            >
              {label} ({count})
            </button>
          );
        })}
      </div>

      {visibleFaqs.length === 0 ? (
        <div className="border border-line bg-surface/30 px-4 py-8 text-center text-xs text-body">
          {faqs.length === 0 ? t("faqsEmptyNone") : t("faqsEmptyFiltered")}
        </div>
      ) : (
        <div className="divide-y divide-line">
          {visibleFaqs.map((faq) => {
            const safeAudience = normalizeFaqAudience(faq.audience);
            const isDeleting = deletingId === faq.id;
            const hasEn = Boolean(
              faq.translations?.en?.question?.trim() &&
                faq.translations?.en?.answer?.trim(),
            );
            const hasRw = Boolean(
              faq.translations?.rw?.question?.trim() &&
                faq.translations?.rw?.answer?.trim(),
            );
            const answer = getAdminDisplayAnswer(faq);

            return (
              <div
                key={faq.id}
                className="flex items-start justify-between gap-4 py-3"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-wider">
                    <span className="text-ink">
                      {safeAudience
                        ? t(audienceLabelKey(safeAudience))
                        : t("audienceUnknown")}
                    </span>
                    <span
                      className={
                        faq.isPublished ? "text-emerald-700" : "text-amber-700"
                      }
                    >
                      {faq.isPublished
                        ? t("faqStatusPublished")
                        : t("faqStatusDraft")}
                    </span>
                    <span className="font-semibold normal-case tracking-normal text-body">
                      {t("faqTranslationSummary", {
                        en: hasEn ? t("faqLangComplete") : t("faqLangIncomplete"),
                        rw: hasRw ? t("faqLangComplete") : t("faqLangIncomplete"),
                      })}
                    </span>
                  </div>
                  <p className="text-[13px] font-semibold text-ink">
                    {getAdminDisplayQuestion(faq)}
                  </p>
                  {answer ? (
                    <p className="text-xs leading-relaxed text-body">{answer}</p>
                  ) : null}
                </div>
                {canManage ? (
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      disabled={isDeleting}
                      aria-label={tActions("edit")}
                      onClick={() => onEdit(faq)}
                      className="cursor-pointer p-1.5 text-body hover:text-ink disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Pencil aria-hidden="true" className="size-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={isDeleting}
                      aria-label={
                        isDeleting ? t("deleting") : tActions("remove")
                      }
                      onClick={() => onRemove(faq.id)}
                      className="cursor-pointer p-1.5 text-body hover:text-rose-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Trash2 aria-hidden="true" className="size-3.5" />
                    </button>
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
