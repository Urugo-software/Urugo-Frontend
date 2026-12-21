"use client";

import { CheckCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

interface NotificationPageHeaderProps {
  unreadCount: number;
  unreadOnly: boolean;
  onToggleUnreadOnly: () => void;
  onMarkAllRead: () => void;
  t: (key: string, params?: Record<string, string | number>) => string;
}

export function NotificationPageHeader({
  unreadCount,
  unreadOnly,
  onToggleUnreadOnly,
  onMarkAllRead,
  t,
}: NotificationPageHeaderProps) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <div className="flex flex-wrap items-baseline gap-3">
          <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            {t("title")}
          </h2>
          {unreadCount > 0 && (
            <span className="text-sm font-semibold text-brand-blue">
              {t("unreadCount", { count: unreadCount })}
            </span>
          )}
        </div>
        <p className="mt-1 text-sm text-body">{t("subtitle")}</p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant={unreadOnly ? "default" : "outline"}
          aria-pressed={unreadOnly}
          onClick={onToggleUnreadOnly}
          className="h-9 cursor-pointer rounded-none px-3.5 text-sm font-semibold"
        >
          {t("unreadOnly")}
        </Button>
        {unreadCount > 0 && (
          <Button
            type="button"
            variant="outline"
            onClick={onMarkAllRead}
            className="h-9 cursor-pointer rounded-none px-3.5 text-sm font-semibold"
          >
            <CheckCheck aria-hidden="true" className="size-4" />
            {t("markAllRead")}
          </Button>
        )}
      </div>
    </div>
  );
}
