import Link from "next/link";
import { ArrowRight, Bell, ShieldCheck } from "lucide-react";
import { useTranslations } from "next-intl";
import { StatusBadge } from "@/components/shared/StatusBadge";
import type { RenterNotification } from "@/types/renter";

interface RenterRecentUpdatesCardProps {
  notifications: RenterNotification[];
  actionableIssuesCount: number;
  isLoadingStanding?: boolean;
  hasStandingError?: boolean;
}

export function RenterRecentUpdatesCard({
  notifications,
  actionableIssuesCount,
  isLoadingStanding = false,
  hasStandingError = false,
}: RenterRecentUpdatesCardProps) {
  const t = useTranslations("renter.overview.updatesCard");
  const tWorkspace = useTranslations("renter.workspace");
  const recent = notifications.slice(0, 3);

  const standingLabel = hasStandingError
    ? t("standingUnavailable")
    : isLoadingStanding
      ? t("standingLoading")
      : actionableIssuesCount > 0
        ? actionableIssuesCount === 1
          ? t("noticePendingSingle", { count: actionableIssuesCount })
          : t("noticePendingPlural", { count: actionableIssuesCount })
        : t("goodStanding");

  const standingTone = hasStandingError || isLoadingStanding
    ? "neutral"
    : actionableIssuesCount > 0
      ? "warning"
      : "success";

  const standingDescription = hasStandingError
    ? t("standingErrorDescription")
    : actionableIssuesCount > 0
      ? t("standingActionDescription")
      : t("standingClearDescription");

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
      <section className="border border-line bg-white p-5 shadow-2xs lg:col-span-2">
        <div className="mb-4 flex items-center justify-between gap-2 border-b border-line pb-3">
          <div className="flex items-center gap-2">
            <Bell aria-hidden="true" className="size-4 text-faint" />
            <h3 className="text-[13px] font-semibold uppercase tracking-wider text-faint">
              {t("title")}
            </h3>
          </div>
          <Link
            href="/renter/notifications"
            className="text-sm font-semibold text-brand-blue hover:underline"
          >
            {t("viewAll")}
          </Link>
        </div>

        {recent.length === 0 ? (
          <p className="py-6 text-center text-sm text-faint">{t("empty")}</p>
        ) : (
          <div className="divide-y divide-line">
            {recent.map((item) => (
              <Link
                key={item.id}
                href={item.href || "/renter/notifications"}
                className="flex items-start justify-between gap-3 py-3 transition-colors hover:bg-surface/50"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="truncate text-sm font-semibold text-ink">
                      {item.title}
                    </span>
                    {!item.read && (
                      <StatusBadge label={tWorkspace("unread")} tone="info" />
                    )}
                  </div>
                  <p className="mt-0.5 line-clamp-1 text-sm text-body">
                    {item.message}
                  </p>
                </div>
                <span className="shrink-0 text-sm text-faint">{item.date}</span>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section className="flex flex-col justify-between border border-line bg-white p-5 shadow-2xs">
        <div>
          <div className="mb-3 flex items-center justify-between gap-2">
            <span className="text-[13px] font-semibold uppercase tracking-wider text-faint">
              {t("rentalStanding")}
            </span>
            <ShieldCheck aria-hidden="true" className="size-4 text-success" />
          </div>
          <StatusBadge label={standingLabel} tone={standingTone} className="text-sm" />
          <p className="mt-2 text-sm leading-relaxed text-body">
            {standingDescription}
          </p>
        </div>

        <Link
          href="/renter/rental-history"
          className="mt-4 flex items-center justify-between border-t border-line pt-3 text-sm font-semibold text-brand-blue hover:underline"
        >
          <span>{t("viewRentalHistory")}</span>
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </section>
    </div>
  );
}
