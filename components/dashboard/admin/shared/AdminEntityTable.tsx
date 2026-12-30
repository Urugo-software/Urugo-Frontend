"use client";

import type { ReactNode } from "react";
import { useState } from "react";
import type { LucideIcon } from "lucide-react";
import { FolderSearch } from "lucide-react";
import { useTranslations } from "next-intl";
import { EmptyStateBox } from "@/components/shared/EmptyStateBox";
import { Pagination } from "@/components/shared/Pagination";
import { paginateItems } from "@/utils/pagination";

export interface AdminTableColumn<T> {
  key: string;
  header: string;
  render: (item: T) => ReactNode;
  className?: string;
}

interface AdminEntityTableProps<T> {
  items: readonly T[];
  columns: AdminTableColumn<T>[];
  getRowKey: (item: T) => string;
  pageSize?: number;
  disableClientPagination?: boolean;
  itemLabel?: string;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyIcon?: LucideIcon;
  onResetEmpty?: () => void;
  resetLabel?: string;
}

export function AdminEntityTable<T>({
  items,
  columns,
  getRowKey,
  pageSize = 6,
  disableClientPagination = false,
  itemLabel,
  emptyTitle,
  emptyDescription,
  emptyIcon = FolderSearch,
  onResetEmpty,
  resetLabel,
}: AdminEntityTableProps<T>) {
  const tCommon = useTranslations("admin.common");
  const tActions = useTranslations("common.actions");
  const [currentPage, setCurrentPage] = useState(1);
  const { items: pagedItems, page, totalPages, totalItems } = paginateItems(items, currentPage, pageSize);
  const visible = disableClientPagination ? items : pagedItems;

  if (items.length === 0) {
    return (
      <EmptyStateBox
        icon={emptyIcon}
        title={emptyTitle ?? tCommon("emptyTitle")}
        description={emptyDescription ?? tCommon("emptyDescription")}
        action={onResetEmpty ? (
          <button type="button" onClick={onResetEmpty} className="cursor-pointer border border-line bg-ink px-4 py-2 text-xs font-semibold text-white hover:bg-ink/90">
            {resetLabel ?? tActions("reset")}
          </button>
        ) : undefined}
      />
    );
  }

  return (
    <div>
      <div className="overflow-x-auto border border-line bg-white shadow-2xs">
        <table className="w-full min-w-[760px] text-left">
          <thead className="border-b border-line bg-surface/70 text-xs font-semibold uppercase tracking-wider text-faint">
            <tr>
              {columns.map((col) => (
                <th key={col.key} className={`px-4 py-3.5 ${col.className ?? ""}`}>
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {visible.map((item) => (
              <tr
                key={getRowKey(item)}
                className="text-sm transition-colors hover:bg-surface/40"
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={`px-4 py-3.5 align-middle ${col.className ?? ""}`}
                  >
                    {col.render(item)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {!disableClientPagination ? (
        <Pagination
          currentPage={page}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
          totalItems={totalItems}
          itemsPerPage={pageSize}
          itemLabel={itemLabel}
        />
      ) : null}
    </div>
  );
}
