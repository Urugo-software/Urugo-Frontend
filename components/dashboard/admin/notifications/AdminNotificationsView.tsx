"use client";

import Link from "next/link";
import { useState } from "react";
import { Bell, CheckCheck } from "lucide-react";
import { useTranslations } from "next-intl";
import { EmptyStateBox } from "@/components/shared/EmptyStateBox";
import { Pagination } from "@/components/shared/Pagination";
import { Button } from "@/components/ui/button";
import {
  useLiveAdminNotificationsQuery,
  useMarkAllLiveAdminNotificationsReadMutation,
  useMarkLiveAdminNotificationReadMutation,
} from "@/hooks/query/admin-platform.hooks";
import { AdminQueryState } from "../shared/AdminQueryState";
import { AdminShellSection } from "../shared/AdminShellSection";

const PAGE_SIZE = 20;

export function AdminNotificationsView() {
  const t = useTranslations("admin.notifications");
  const tL = useTranslations("admin.live");
  const [page, setPage] = useState(1);
  const query = useLiveAdminNotificationsQuery({ page, limit: PAGE_SIZE });
  const markRead = useMarkLiveAdminNotificationReadMutation();
  const markAll = useMarkAllLiveAdminNotificationsReadMutation();

  const items = query.data?.items ?? [];
  const unread = query.data?.unreadCount ?? 0;
  const pagination = query.data?.pagination;

  return (
    <AdminShellSection
      title={t("title")}
      description={tL("notificationsDesc")}
      action={
        unread > 0 ? (
          <Button type="button" variant="outline" disabled={markAll.isPending} onClick={() => void markAll.mutateAsync()} className="h-9 rounded-none border-line px-3 text-xs font-semibold">
            <CheckCheck aria-hidden="true" className="mr-1.5 size-3.5" />
            {tL("markAllReadCount", { count: unread })}
          </Button>
        ) : undefined
      }
    >
      {query.isLoading || query.isError ? (
        <AdminQueryState isLoading={query.isLoading} isError={query.isError} onRetry={() => void query.refetch()} />
      ) : items.length === 0 ? (
        <EmptyStateBox icon={Bell} title={t("emptyTitle")} description={t("emptyDesc")} />
      ) : (
        <div className="space-y-4">
          <div className="divide-y divide-line border border-line bg-white shadow-2xs">
            {items.map((n) => (
              <div key={n.id} className={`flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center ${!n.isRead ? "bg-brand-tint/20" : "bg-white"}`}>
                <div className="min-w-0 space-y-1">
                  <p className="text-[11px] text-faint">{n.type} · {new Date(n.createdAt).toLocaleString()}</p>
                  {n.actionUrl ? (
                    <Link href={n.actionUrl} onClick={() => { if (!n.isRead) markRead.mutate(n.id); }} className="block text-sm font-bold text-ink hover:underline">{n.title}</Link>
                  ) : (
                    <p className="text-sm font-bold text-ink">{n.title}</p>
                  )}
                  <p className="text-xs text-body">{n.message}</p>
                </div>
                {!n.isRead ? (
                  <Button type="button" variant="outline" onClick={() => markRead.mutate(n.id)} className="h-8 shrink-0 rounded-none border-line px-2.5 text-xs font-semibold">
                    {tL("markRead")}
                  </Button>
                ) : null}
              </div>
            ))}
          </div>
          {pagination && pagination.total > 0 ? (
            <Pagination currentPage={pagination.page} totalPages={Math.max(1, pagination.totalPages)} onPageChange={setPage} totalItems={pagination.total} itemsPerPage={pagination.limit} itemLabel={tL("notificationsLabel")} />
          ) : null}
        </div>
      )}
    </AdminShellSection>
  );
}
