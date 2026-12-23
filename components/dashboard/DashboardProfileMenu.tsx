"use client";

import Link from "next/link";
import { useState } from "react";
import { House, LogOut } from "lucide-react";
import { useTranslations } from "next-intl";
import { UserAvatar } from "@/components/shared/UserAvatar";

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

interface DashboardProfileMenuProps {
  pathname: string;
}

function AvatarContent({ src, name }: { src?: string | null; name: string }) {
  return <UserAvatar src={src} name={name} className="size-full border-0 bg-transparent text-xs font-bold text-brand-blue" />;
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
  const avatarSrc = sessionUser?.image ?? null;

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger
        render={
          <button
            type="button"
            aria-label={t("openAria")}
            title={displayName}
            className="flex size-9 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full border border-line bg-brand-tint text-xs font-bold text-brand-blue transition-colors hover:border-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
          >
            <AvatarContent src={avatarSrc} name={displayName} />
          </button>
        }
      />

      <DropdownMenuContent
        align="end"
        sideOffset={8}
        className="w-72 max-w-[calc(100vw-2rem)] rounded-none border border-line bg-white p-0 font-sans text-ink shadow-lg ring-0"
      >
        <div className="flex items-center gap-3 border-b border-line bg-surface/50 px-4 py-3.5">
          <span className="grid size-9 shrink-0 place-items-center overflow-hidden rounded-none border border-line bg-brand-tint text-xs font-bold tracking-wide text-brand-blue">
            <AvatarContent src={avatarSrc} name={displayName} />
          </span>
          <div className="min-w-0 flex-1 space-y-0.5">
            <p className="truncate text-sm font-bold leading-snug tracking-tight text-ink">{displayName}</p>
            {displayEmail && <p className="truncate text-xs leading-snug text-body">{displayEmail}</p>}
          </div>
        </div>

        <DropdownMenuGroup className="py-1.5">
          <DropdownMenuLabel className="px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-faint">
            {tLanguage("label")}
          </DropdownMenuLabel>
          <DropdownMenuRadioGroup
            value={activeLocale}
            onValueChange={(value) => {
              if (value === "en" || value === "rw") switchLocale(value);
            }}
          >
            {(["en", "rw"] as const).map((locale) => (
              <DropdownMenuRadioItem
                key={locale}
                value={locale}
                disabled={isPending}
                className="cursor-pointer gap-2 rounded-none py-2.5 pl-4 pr-9 text-[13px] font-medium text-ink transition-colors focus:bg-surface focus:text-ink data-checked:bg-brand-tint/40 data-checked:font-semibold data-checked:text-brand-blue"
              >
                {tLanguage(locale)}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>

        <DropdownMenuSeparator className="mx-0 my-0 bg-line" />

        <div className="py-1.5">
          <DropdownMenuItem
            render={<Link href="/" onClick={() => setOpen(false)} />}
            className="cursor-pointer gap-2.5 rounded-none px-4 py-2.5 text-[13px] font-medium text-ink transition-colors focus:bg-surface focus:text-ink"
          >
            <House aria-hidden="true" className="size-4 text-body" />
            <span>{tActions("backToHome")}</span>
          </DropdownMenuItem>

          <DropdownMenuItem
            variant="destructive"
            disabled={logout.isPending}
            onClick={() => { setOpen(false); logout.mutate(); }}
            className="cursor-pointer gap-2.5 rounded-none px-4 py-2.5 text-[13px] font-medium transition-colors"
          >
            <LogOut aria-hidden="true" className="size-4" />
            <span>{logout.isPending ? tActions("signingOut") : tActions("signOut")}</span>
          </DropdownMenuItem>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
