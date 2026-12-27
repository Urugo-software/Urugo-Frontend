import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export interface AdminStatCardItem {
  label: string;
  value: string;
  helper: string;
  href?: string;
  accent?: "default" | "success" | "warning" | "danger";
}

const ACCENT_VALUE: Record<
  NonNullable<AdminStatCardItem["accent"]>,
  string
> = {
  default: "text-ink",
  success: "text-emerald-700",
  warning: "text-amber-700",
  danger: "text-red-600",
};

const COLUMN_CLASSES: Record<3 | 4 | 5, string> = {
  3: "sm:grid-cols-2 xl:grid-cols-3",
  4: "sm:grid-cols-2 xl:grid-cols-4",
  5: "sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5",
};

interface AdminStatGridProps {
  items: AdminStatCardItem[];
  columns?: 3 | 4 | 5;
}

export function AdminStatGrid({ items, columns = 4 }: AdminStatGridProps) {
  return (
    <div className={`grid grid-cols-1 gap-6 ${COLUMN_CLASSES[columns]}`}>
      {items.map((item) => {
        const content = (
          <div className="flex h-full flex-col justify-between border border-line bg-white p-5.5 shadow-2xs transition-colors hover:border-brand-blue/40 sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <span className="text-xs font-semibold uppercase leading-snug tracking-wider text-faint">
                {item.label}
              </span>
              {item.href ? (
                <ArrowUpRight
                  aria-hidden="true"
                  className="size-4 shrink-0 text-faint"
                />
              ) : null}
            </div>

            <div className="mt-4">
              <p
                className={`text-2xl font-bold tracking-tight tabular-nums ${
                  ACCENT_VALUE[item.accent ?? "default"]
                }`}
              >
                {item.value}
              </p>
              <p className="mt-3 text-[13px] leading-relaxed tracking-wide text-body">
                {item.helper}
              </p>
            </div>
          </div>
        );

        return item.href ? (
          <Link key={item.label} href={item.href} className="block h-full">
            {content}
          </Link>
        ) : (
          <div key={item.label} className="h-full">
            {content}
          </div>
        );
      })}
    </div>
  );
}
