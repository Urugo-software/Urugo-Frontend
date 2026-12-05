"use client";

import { useRouter } from "next/navigation";
import { useLocale } from "next-intl";
import { useTransition } from "react";

import { setAppLocale } from "@/i18n/actions";
import type { AppLocale } from "@/i18n/config";

export function useAppLocaleSwitch(onSwitched?: () => void) {
  const activeLocale = useLocale() as AppLocale;
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const switchLocale = (nextLocale: AppLocale) => {
    if (nextLocale === activeLocale || isPending) return;
    startTransition(async () => {
      await setAppLocale(nextLocale);
      router.refresh();
      onSwitched?.();
    });
  };

  return { activeLocale, isPending, switchLocale };
}
