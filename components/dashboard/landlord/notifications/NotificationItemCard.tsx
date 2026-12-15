"use client";

import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Bell,
  Calendar,
  Check,
  DollarSign,
  FileText,
  MessageSquare,
  Settings2,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import type { AppLocale } from "@/i18n/config";
import { formatDateTimeLocalized } from "@/i18n/formatting";
import { cn } from "@/lib/utils";
import type { LandlordNotificationItem } from "@/types/landlord";

const CATEGORY_META = {
  payment: { icon: DollarSign, key: "payment", tone: "text-success" },
  dispute: { icon: AlertTriangle, key: "dispute", tone: "text-amber-700" },
  tenancy: { icon: FileText, key: "tenancy", tone: "text-brand-blue" },
  inquiry: { icon: MessageSquare, key: "inquiry", tone: "text-brand-blue" },
  viewing: { icon: Calendar, key: "viewing", tone: "text-brand" },
  system: { icon: Settings2, key: "system", tone: "text-faint" },
} as const;

interface NotificationItemCardProps {
  notif: LandlordNotificationItem;
  isBusy?: boolean;
  onMarkRead: (id: string) => void;
}

export function NotificationItemCard({
  notif,
  isBusy = false,
  onMarkRead,
}: NotificationItemCardProps) {
  const t = useTranslations("landlord.notifications");
  const locale = useLocale() as AppLocale;
  const actionLabel = notif.actionLabel || t("viewDetailsFallback");
  const meta = CATEGORY_META[notif.category] ?? {
    icon: Bell,
    key: "fallback",
    tone: "text-faint",
  };
  const Icon = meta.icon;

  return (
    <article
      className={cn(
        "flex flex-col justify-between gap-4 p-5 transition-colors sm:flex-row sm:items-start",
        notif.isUnread
          ? "border-l-2 border-l-brand-blue bg-brand-tint/30"
          : "bg-white hover:bg-surface/40",
      )}
    >
      <div className="flex min-w-0 flex-1 items-start gap-4">
        <div className="flex size-10 shrink-0 items-center justify-center border border-line bg-white">
          <Icon className={cn("size-4", meta.tone)} />
        </div>

        <div className="min-w-0 space-y-1.5">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[13px]">
            <span className={cn("font-semibold", meta.tone)}>
              {t(`categories.${meta.key}`)}
            </span>
            <span aria-hidden="true" className="text-line">&middot;</span>
            <span className="text-faint">
              {formatDateTimeLocalized(notif.timestamp, locale)}
            </span>
            {notif.isUnread && (
              <>
                <span aria-hidden="true" className="text-line">&middot;</span>
                <span className="font-semibold text-brand-blue">{t("unreadBadge")}</span>
              </>
            )}
          </div>

          <h2 className="text-[15px] font-semibold leading-snug text-ink">{notif.title}</h2>
          <p className="text-sm leading-relaxed text-body">{notif.message}</p>

          {notif.actionHref && (
            <div className="pt-1">
              <Link
                href={notif.actionHref}
                onClick={() => { if (notif.isUnread) onMarkRead(notif.id); }}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline"
              >
                <span>{actionLabel}</span>
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            </div>
          )}
        </div>
      </div>

      {notif.isUnread ? (
        <div className="flex shrink-0 items-center gap-1 self-end sm:self-start">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            disabled={isBusy}
            title={t("markAsRead")}
            aria-label={t("markAsRead")}
            onClick={() => onMarkRead(notif.id)}
            className="size-8 cursor-pointer rounded-none text-faint hover:text-ink"
          >
            <Check className="size-4" />
          </Button>
        </div>
      ) : null}
    </article>
  );
}
