"use client";

import Link from "next/link";
import { useState } from "react";
import { House, LogOut, UserRound } from "lucide-react";
import { useTranslations } from "next-intl";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useLogout } from "@/hooks/mutate/useLogout";
import { useAuthSession } from "@/hooks/query/useAuthSession";
import { useAppLocaleSwitch } from "@/hooks/useAppLocaleSwitch";
import { useDashboardPersona } from "@/hooks/useDashboardPersona";
import { getInitials } from "@/utils/initials";

interface DashboardProfileMenuProps {
  pathname: string;
}

function AvatarContent({ initials }: { initials: string }) {
  if (!initials) {
    return <UserRound aria-hidden="true" className="size-4" />;
  }

  return <span aria-hidden="true">{initials}</span>;
}

export function DashboardProfileMenu({ pathname }: DashboardProfileMenuProps) {
  const [open, setOpen] = useState(false);
  const t = useTranslations("common.profileMenu");
  const tLanguage = useTranslations("common.language");
  const tActions = useTranslations("common.actions");
  const logout = useLogout();
  const { data: sessionUser } = useAuthSession();
  const persona = useDashboardPersona(pathname);
  const { activeLocale, isPending, switchLocale } = useAppLocaleSwitch(() =>
    setOpen(false),
  );

  const displayName = sessionUser?.name?.trim() || persona.name;
  const displayEmail = sessionUser?.email?.trim() || persona.subtitle;
  const initials = getInitials(displayName) || persona.initials;

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger
        render={
          <button
            type="button"
            aria-label={t("openAria")}
            title={displayName}
            className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-line bg-brand-tint text-xs font-bold text-brand-blue transition-colors hover:border-brand hover:bg-brand hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
          >
            <AvatarContent initials={initials} />
          </button>
        }
      />

      <DropdownMenuContent
        align="end"
        sideOffset={8}
        className="w-72 max-w-[calc(100vw-2rem)] rounded-xl border border-line bg-white p-0 shadow-lg ring-0"
      >
        <div className="flex items-center gap-3 border-b border-line px-4 py-3.5">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-tint text-sm font-bold text-brand-blue">
            <AvatarContent initials={initials} />
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-ink">{displayName}</p>
            {displayEmail && (
              <p className="truncate text-xs text-faint">{displayEmail}</p>
            )}
          </div>
        </div>

        <div className="p-1.5">
          <DropdownMenuGroup>
            <DropdownMenuLabel className="px-2.5 pt-1.5 pb-1 text-[11px] font-bold uppercase tracking-wider text-faint">
              {tLanguage("label")}
            </DropdownMenuLabel>
            <DropdownMenuRadioGroup
              value={activeLocale}
              onValueChange={(value) => {
                if (value === "en" || value === "rw") {
                  switchLocale(value);
                }
              }}
            >
              {(["en", "rw"] as const).map((locale) => (
                <DropdownMenuRadioItem
                  key={locale}
                  value={locale}
                  disabled={isPending}
                  className="gap-2 rounded-lg py-2 pl-2.5 pr-8 text-sm font-semibold"
                >
                  {tLanguage(locale)}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuGroup>

          <DropdownMenuSeparator className="my-1.5 bg-line" />

          <DropdownMenuItem
            render={<Link href="/" onClick={() => setOpen(false)} />}
            className="gap-2.5 rounded-lg px-2.5 py-2 text-sm font-semibold text-ink"
          >
            <House aria-hidden="true" className="size-4" />
            {tActions("backToHome")}
          </DropdownMenuItem>

          <DropdownMenuItem
            variant="destructive"
            disabled={logout.isPending}
            onClick={() => {
              setOpen(false);
              logout.mutate();
            }}
            className="gap-2.5 rounded-lg px-2.5 py-2 text-sm font-semibold"
          >
            <LogOut aria-hidden="true" className="size-4" />
            {logout.isPending ? tActions("signingOut") : tActions("signOut")}
          </DropdownMenuItem>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
