"use client";

import { Plus } from "lucide-react";
import { useTranslations } from "next-intl";

interface Props {
  onNewAgreement: () => void;
}

export function AgreementsPageHeader({ onNewAgreement }: Props) {
  const t = useTranslations("landlord.agreements.header");

  return (
    <div className="flex flex-col gap-3 border-b border-line pb-5 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-heading text-xl font-bold tracking-tight text-ink sm:text-2xl">
          {t("title")}
        </h1>
        <p className="mt-1 text-sm text-body">{t("subtitle")}</p>
      </div>

      <button
        type="button"
        onClick={onNewAgreement}
        className="inline-flex h-9 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-none bg-ink px-3.5 text-xs font-semibold text-white transition-colors hover:bg-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
      >
        <Plus className="size-3.5" />
        <span>{t("newAgreement")}</span>
      </button>
    </div>
  );
}
