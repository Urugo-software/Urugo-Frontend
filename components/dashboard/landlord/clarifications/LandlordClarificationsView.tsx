"use client";

import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import { AlertCircle, CheckSquare } from "lucide-react";
import { useTranslations } from "next-intl";
import { EmptyStateBox } from "@/components/shared/EmptyStateBox";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import {
  useLandlordClarificationsQuery,
  useRespondToClarificationMutation,
} from "@/hooks/query/landlord-clarifications.hooks";
import {
  formatClarificationDate,
  getEffectiveClarificationStatus,
  isClarificationStatusTone,
  type LandlordClarificationStatus,
} from "@/utils/landlord-clarifications";
import { ClarificationDetailCard } from "./ClarificationDetailCard";

const FILTER_TABS: Array<"ALL" | LandlordClarificationStatus> = [
  "ALL",
  "PENDING",
  "SUBMITTED",
  "REVIEWED",
  "EXPIRED",
];

export function LandlordClarificationsView() {
  const t = useTranslations("landlord.clarifications");
  const { data: items = [], isLoading, isError, refetch } = useLandlordClarificationsQuery();
  const respondMutation = useRespondToClarificationMutation();
  const [filter, setFilter] = useState<"ALL" | LandlordClarificationStatus>("ALL");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const sorted = [...items].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    if (filter === "ALL") return sorted;
    return sorted.filter((item) => getEffectiveClarificationStatus(item.status, item.dueAt) === filter);
  }, [items, filter]);

  const activeItem = filtered.find((item) => item.id === selectedId) ?? filtered[0] ?? null;

  const handleRespond = async (payload: { clarificationId: string; response: string; files: File[] }) => {
    await respondMutation.mutateAsync(payload);
    toast.success(t("submitSuccess"));
  };

  return (
    <div className="min-h-0 flex-1 overflow-y-auto bg-surface/30">
      <div className="space-y-6 p-4 pb-16 sm:p-8 md:p-10">
        <div className="space-y-1.5">
          <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">{t("title")}</h2>
          <p className="text-sm text-body">{t("subtitle")}</p>
        </div>

        <div className="flex flex-wrap gap-2" role="tablist" aria-label={t("title")}>
          {FILTER_TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={filter === tab}
              onClick={() => setFilter(tab)}
              className={`cursor-pointer border px-3 py-1.5 text-xs font-semibold transition-colors ${filter === tab ? "border-brand bg-brand text-white" : "border-line bg-white text-body hover:bg-surface hover:text-ink"}`}
            >
              {t(`filters.${tab}`)}
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="border border-line bg-white p-10 text-center text-sm text-body">{t("loading")}</div>
        ) : isError ? (
          <EmptyStateBox icon={AlertCircle} title={t("errorTitle")} description={t("errorDesc")} action={<Button type="button" onClick={() => void refetch()} className="rounded-none bg-brand text-xs text-white">{t("retry")}</Button>} />
        ) : items.length === 0 ? (
          <EmptyStateBox icon={CheckSquare} title={t("emptyTitle")} description={t("emptyDesc")} />
        ) : filtered.length === 0 ? (
          <EmptyStateBox icon={CheckSquare} title={t("filteredEmptyTitle")} description={t("filteredEmptyDesc")} />
        ) : (
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.3fr)]">
            <ul className="divide-y divide-line border border-line bg-white shadow-2xs">
              {filtered.map((item) => {
                const eff = getEffectiveClarificationStatus(item.status, item.dueAt);
                const selected = activeItem?.id === item.id;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedId(item.id)}
                      className={`w-full cursor-pointer px-4 py-3.5 text-left transition-colors ${selected ? "bg-surface/80" : "hover:bg-surface/40"}`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-ink">{item.property.title}</span>
                        <StatusBadge label={t(`status.${eff}`)} tone={isClarificationStatusTone(eff)} />
                      </div>
                      <p className="mt-1 text-xs text-body">{item.property.propety_number} &middot; {t(`categories.${item.report.category}`)}</p>
                      <p className="mt-1 text-xs tabular-nums text-faint">{t("requestedLabel")}: {formatClarificationDate(item.createdAt)} &middot; {t("deadlineLabel")}: {formatClarificationDate(item.dueAt)}</p>
                    </button>
                  </li>
                );
              })}
            </ul>

            {activeItem ? (
              <ClarificationDetailCard item={activeItem} isSubmitting={respondMutation.isPending} onSubmitResponse={handleRespond} />
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}
