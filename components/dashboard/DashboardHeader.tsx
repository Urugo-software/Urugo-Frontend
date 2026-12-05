"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut } from "lucide-react";
import { useTranslations } from "next-intl";

import { LanguageSwitcher } from "@/components/shared/LanguageSwitcher";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  resolveDashboardTitle,
  resolveDashboardTitleKey,
} from "@/utils/dashboard-titles";
import { DashboardNotificationsDropdown } from "./DashboardNotificationsDropdown";
import { DashboardProfileMenu } from "./DashboardProfileMenu";
import MobileNavWrapper from "./home-seeker/mobile-nav/mobile-nav-wrapper";
import { useLogout } from "@/hooks/mutate/useLogout";

interface DashboardHeaderProps {
  title?: string;
}

export function DashboardHeader({ title }: DashboardHeaderProps) {
  const pathname = usePathname();
  const tTitles = useTranslations("common.dashboardTitles");
  const tActions = useTranslations("common.actions");
  const logout = useLogout();

  const titleKey = resolveDashboardTitleKey(pathname);
  const currentTitle =
    title ?? (titleKey ? tTitles(titleKey) : resolveDashboardTitle(pathname));

  return (
    <header className="sticky top-0 z-20 flex h-18 shrink-0 items-center justify-between gap-3 border-b border-line bg-white/90 px-4 backdrop-blur-md sm:gap-4 sm:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <MobileNavWrapper />
        <h1 className="truncate text-xl font-bold text-ink sm:text-2xl">
          {currentTitle}
        </h1>
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <div className="hidden items-center gap-2 sm:gap-3 md:flex">
          <LanguageSwitcher variant="compact" shape="square" />

          <Link
            href="/"
            className={cn(
              buttonVariants({ variant: "outline" }),
              "hidden h-9 rounded-none border-line px-4 text-xs font-semibold text-ink hover:bg-brand hover:text-white md:inline-flex",
            )}
          >
            {tActions("backToHome")}
          </Link>

          <button
            type="button"
            aria-label={
              logout.isPending ? tActions("signingOut") : tActions("signOut")
            }
            onClick={() => logout.mutate()}
            disabled={logout.isPending}
            className="inline-flex h-9 items-center gap-2 border border-line bg-white px-3 text-xs font-semibold text-ink transition-colors hover:bg-surface disabled:cursor-not-allowed disabled:opacity-60"
          >
            <LogOut aria-hidden="true" className="size-4" />
            <span className="hidden sm:inline">
              {logout.isPending ? tActions("signingOut") : tActions("signOut")}
            </span>
          </button>
        </div>

        <DashboardNotificationsDropdown pathname={pathname} />

        <div className="md:hidden">
          <DashboardProfileMenu pathname={pathname} />
        </div>
      </div>
    </header>
  );
}
