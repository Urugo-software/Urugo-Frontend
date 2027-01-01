"use client";

import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import type { PublicFaqItem } from "@/types/admin";

interface PublicFaqsSectionProps {
  faqs: PublicFaqItem[];
  onAdd: () => void;
  onEdit: (faq: PublicFaqItem) => void;
  onRemove: (id: string) => void;
}

type AudienceFilterValue = "ALL_AUDIENCES" | PublicFaqItem["audience"];

const VALID_AUDIENCES = new Set<PublicFaqItem["audience"]>([
  "All",
  "Home Seeker",
  "Landlord",
  "Renter",
]);

const AUDIENCE_FILTERS: AudienceFilterValue[] = [
  "ALL_AUDIENCES",
  "All",
  "Home Seeker",
  "Landlord",
  "Renter",
];

export function normalizeFaqAudience(value: unknown): PublicFaqItem["audience"] | null {
  if (typeof value === "string" && VALID_AUDIENCES.has(value as PublicFaqItem["audience"])) {
    return value as PublicFaqItem["audience"];
  }
  return null;
}

function audienceLabelKey(audience: PublicFaqItem["audience"]): string {
  if (audience === "All") return "audienceTargetAll";
  if (audience === "Home Seeker") return "audienceHomeSeeker";
  if (audience === "Landlord") return "audienceLandlord";
  return "audienceRenter";
}

export function PublicFaqsSection({
  faqs,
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
        <Button
          type="button"
          variant="outline"
          onClick={onAdd}
          className="h-8 rounded-none border-line px-3 text-xs font-semibold text-ink hover:bg-surface"
        >
          <Plus aria-hidden="true" className="mr-1 size-3.5" />
          {t("addFaq")}
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-2 border-b border-line pb-3">
        {AUDIENCE_FILTERS.map((aud) => {
          const active = filter === aud;
          const count =
            aud === "ALL_AUDIENCES"
              ? faqs.length
              : faqs.filter((f) => normalizeFaqAudience(f.audience) === aud).length;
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
            return (
              <div
                key={faq.id}
                className="flex items-start justify-between gap-4 py-3"
              >
                <div className="min-w-0 space-y-1">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-ink">
                    {safeAudience ? t(audienceLabelKey(safeAudience)) : t("audienceUnknown")}
                  </span>
                  <p className="text-[13px] font-semibold text-ink">
                    {faq.question}
                  </p>
                  <p className="text-xs leading-relaxed text-body">{faq.answer}</p>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    aria-label={tActions("edit")}
                    onClick={() => onEdit(faq)}
                    className="cursor-pointer p-1.5 text-body hover:text-ink"
                  >
                    <Pencil aria-hidden="true" className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label={tActions("remove")}
                    onClick={() => onRemove(faq.id)}
                    className="cursor-pointer p-1.5 text-body hover:text-rose-700"
                  >
                    <Trash2 aria-hidden="true" className="size-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
