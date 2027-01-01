"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Megaphone } from "lucide-react";
import { usePublicContent } from "@/hooks/query/usePublicContent";
import { doesAnnouncementMatchPath } from "@/lib/announcement-targets";

function isInternalHref(href: string): boolean {
  return href.startsWith("/") && !href.startsWith("//");
}

function isSafeHttpsHref(href: string): boolean {
  try {
    const parsed = new URL(href);
    return parsed.protocol === "https:" && !parsed.username && !parsed.password;
  } catch {
    return false;
  }
}

export function PublicAnnouncementBanner() {
  const pathname = usePathname();
  const { data } = usePublicContent();
  const announcement = data?.announcement;

  if (!announcement || !announcement.enabled) return null;
  if (!doesAnnouncementMatchPath(announcement.targets, pathname)) return null;

  const message = announcement.message.trim();
  const title = announcement.title.trim();
  const ctaLabel = announcement.ctaLabel.trim();
  const ctaHref = announcement.ctaHref.trim();
  const showCta =
    Boolean(ctaLabel) &&
    Boolean(ctaHref) &&
    (isInternalHref(ctaHref) || isSafeHttpsHref(ctaHref));

  if (!title && !message) return null;

  return (
    <div
      role="region"
      aria-label="Platform announcement"
      className="w-full bg-amber-700 text-white"
    >
      <div className="flex w-full flex-wrap items-center justify-center gap-x-2.5 gap-y-1 px-4 py-2 text-center text-xs leading-snug sm:text-[13px]">
        <Megaphone aria-hidden="true" className="size-3.5 shrink-0" />
        <p className="font-medium">
          {title ? <span className="font-bold">{title}</span> : null}
          {title && message ? <span className="mx-1.5">—</span> : null}
          {message ? <span>{message}</span> : null}
        </p>
        {showCta ? (
          isInternalHref(ctaHref) ? (
            <Link
              href={ctaHref}
              className="shrink-0 font-semibold text-white underline underline-offset-2 transition-opacity hover:opacity-85"
            >
              {ctaLabel}
            </Link>
          ) : (
            <a
              href={ctaHref}
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 font-semibold text-white underline underline-offset-2 transition-opacity hover:opacity-85"
            >
              {ctaLabel}
            </a>
          )
        ) : null}
      </div>
    </div>
  );
}
