"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ArrowLeftRight, ChevronsUpDown, Loader2, LogOut, UserRound } from "lucide-react";
import { useTranslations } from "next-intl";

import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useLogout } from "@/hooks/mutate/useLogout";
import { useAuthSession } from "@/hooks/query/useAuthSession";
import { resolveSidebarAccount } from "@/utils/sidebar-account";
import { getSwitchTargetWorkspace, writeWorkspacePreference } from "@/utils/workspace-roles";

interface SidebarAccountMenuProps {
  onOpenChange?: (open: boolean) => void;
  onAfterLogout?: () => void;
  onAfterNavigate?: () => void;
}

export function SidebarAccountMenu({ onOpenChange, onAfterLogout, onAfterNavigate }: SidebarAccountMenuProps) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const t = useTranslations("common.accountMenu");
  const tActions = useTranslations("common.actions");
  const { data: sessionUser } = useAuthSession();
  const logout = useLogout();

  const account = resolveSidebarAccount(sessionUser, pathname);
  const switchTarget = getSwitchTargetWorkspace(pathname, sessionUser);
  const displayName = account.displayName || t("accountFallback");
  const roleLabel = t(`roles.${account.roleKey}`);

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);
    onOpenChange?.(nextOpen);
  };

  const handleLogout = () => {
    if (logout.isPending) return;
    logout.mutate(undefined, {
      onSuccess: () => {
        handleOpenChange(false);
        onAfterLogout?.();
      },
    });
  };

  const handleSwitchWorkspace = () => {
    if (!switchTarget || !sessionUser) return;
    writeWorkspacePreference(sessionUser.id, switchTarget.role);
    handleOpenChange(false);
    onAfterNavigate?.();
    router.push(switchTarget.href);
  };

  return (
    <div className="shrink-0 border-t border-line bg-surface p-3">
      <DropdownMenu open={open} onOpenChange={handleOpenChange}>
        <DropdownMenuTrigger
          render={
            <button
              type="button"
              aria-label={t("openAria")}
              className="flex w-full cursor-pointer items-center justify-between gap-2.5 border border-transparent px-2 py-2 text-left transition-colors hover:border-line hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand data-popup-open:border-brand/40 data-popup-open:bg-white"
            >
              <span className="flex min-w-0 items-center gap-3">
                <span className="grid size-10 shrink-0 place-items-center border border-line bg-brand-tint text-sm font-bold text-brand-blue">
                  {account.initials ? <span aria-hidden="true">{account.initials}</span> : <UserRound aria-hidden="true" className="size-4" />}
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-[13.5px] font-bold leading-snug text-ink">{displayName}</span>
                  <span className="block truncate text-[12.5px] leading-snug text-faint">{roleLabel}</span>
                </span>
              </span>
              <ChevronsUpDown aria-hidden="true" className="size-4 shrink-0 text-faint" />
            </button>
          }
        />

        <DropdownMenuContent
          side="top"
          align="start"
          sideOffset={8}
          className="w-(--anchor-width) min-w-56 rounded-none border border-line bg-white p-0 font-sans text-ink shadow-lg ring-0"
        >
          <div className="border-b border-line bg-surface/60 px-3.5 py-3">
            <p className="truncate text-[13.5px] font-bold leading-snug text-ink">{displayName}</p>
            <p className="truncate text-[12.5px] font-medium leading-snug text-brand-blue">{roleLabel}</p>
            {account.email && <p className="mt-0.5 truncate text-[12.5px] leading-snug text-body">{account.email}</p>}
          </div>
          <DropdownMenuSeparator className="mx-0 my-0 bg-line" />
          <div className="p-1">
            <DropdownMenuItem variant="destructive" closeOnClick={false} disabled={logout.isPending} onClick={handleLogout} className="cursor-pointer gap-2.5 rounded-none px-3 py-2.5 text-[13px] font-semibold transition-colors">
              {logout.isPending ? <Loader2 aria-hidden="true" className="size-4 animate-spin" /> : <LogOut aria-hidden="true" className="size-4" />}
              <span>{logout.isPending ? tActions("signingOut") : tActions("signOut")}</span>
            </DropdownMenuItem>
            {switchTarget && (
              <DropdownMenuItem disabled={logout.isPending} onClick={handleSwitchWorkspace} className="cursor-pointer gap-2.5 rounded-none px-3 py-2.5 text-[13px] font-semibold text-ink transition-colors focus:bg-surface focus:text-brand">
                <ArrowLeftRight aria-hidden="true" className="size-4 text-brand" />
                <span>{switchTarget.role === "LANDLORD" ? t("switchToLandlord") : t("switchToRenter")}</span>
              </DropdownMenuItem>
            )}
          </div>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
