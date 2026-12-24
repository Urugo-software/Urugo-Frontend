"use client";

import { useTranslations } from "next-intl";
import { UserAvatar } from "@/components/shared/UserAvatar";
import type { ConversationDisplayItem } from "@/utils/direct-messages";
import { cn } from "@/lib/utils";

interface Props {
  items: ConversationDisplayItem[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

export function ConversationSidebar({ items, selectedId, onSelect }: Props) {
  const t = useTranslations("common.directMessages");

  return (
    <aside className="flex w-full shrink-0 flex-col border-b border-line bg-white md:w-72 md:border-r md:border-b-0">
      <div className="border-b border-line px-4 py-3.5">
        <h2 className="text-sm font-bold text-ink">{t("title")}</h2>
        <p className="text-xs text-body">{t("subtitle")}</p>
      </div>

      <div className="max-h-56 flex-1 divide-y divide-line overflow-y-auto md:max-h-none">
        {items.length === 0 ? (
          <p className="p-4 text-sm text-body">{t("noConversations")}</p>
        ) : (
          items.map(({ conversation: conv, hasMultipleLeasesForProperty, leaseShortRef }) => {
            const active = conv.id === selectedId;
            return (
              <button
                key={conv.id}
                type="button"
                aria-current={active ? "true" : undefined}
                onClick={() => onSelect(conv.id)}
                className={cn(
                  "flex w-full items-center gap-3 px-4 py-3 text-left transition-colors",
                  active ? "bg-brand/5" : "hover:bg-surface/60",
                )}
              >
                <UserAvatar
                  src={conv.counterparty.image ?? undefined}
                  name={conv.counterparty.name}
                  className="size-9 shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className={cn("truncate text-sm text-ink", active ? "font-bold" : "font-semibold")}>
                      {conv.counterparty.name}
                    </span>
                    {conv.unreadCount > 0 ? (
                      <span className="inline-flex min-w-5 items-center justify-center bg-brand px-1.5 py-0.5 text-[11px] font-bold text-white">
                        {conv.unreadCount}
                      </span>
                    ) : null}
                  </div>
                  <p className="truncate text-xs text-faint">
                    {conv.propertyTitle}
                    {hasMultipleLeasesForProperty ? ` · ${t("leaseRef", { ref: leaseShortRef })}` : ""}
                  </p>
                </div>
              </button>
            );
          })
        )}
      </div>
    </aside>
  );
}
