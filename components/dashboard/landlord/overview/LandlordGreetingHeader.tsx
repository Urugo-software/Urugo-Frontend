"use client";

import Link from "next/link";
import {
  Building2,
  Calendar,
  CreditCard,
  FileText,
  MessageSquare,
  Plus,
  UserPlus,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { LandlordServiceMode } from "@/types/landlord";

interface LandlordGreetingHeaderProps {
  name: string;
  serviceMode: LandlordServiceMode;
}

export function LandlordGreetingHeader({
  name,
  serviceMode,
}: LandlordGreetingHeaderProps) {
  const t = useTranslations("landlord.overview.greeting");
  const firstName = name.split(/\s+/)[0] || t("fallbackName");

  const isListingOnly = serviceMode === "listing_only";
  const quickActions = isListingOnly
    ? [
        { label: t("actions.addListing"), href: "/landlord/properties/new", icon: Plus, primary: true },
        { label: t("actions.inquiries"), href: "/landlord/inquiries", icon: MessageSquare },
        { label: t("actions.viewings"), href: "/landlord/viewings", icon: Calendar },
      ]
    : [
        { label: t("actions.addProperty"), href: "/landlord/properties/new", icon: Building2, primary: true },
        { label: t("actions.addRenter"), href: "/landlord/renters/add", icon: UserPlus },
        { label: t("actions.agreements"), href: "/landlord/agreements", icon: FileText },
        { label: t("actions.payments"), href: "/landlord/payments", icon: CreditCard },
      ];

  return (
    <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
      <div className="min-w-0 space-y-2.5">
        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            {t("welcome", { name: firstName })}
          </h2>
          <span aria-hidden="true" className="text-line">&middot;</span>
          <Link href="/landlord/settings?tab=service" className="hover:underline">
            <StatusBadge
              label={isListingOnly ? t("listingOnlyPlan") : t("managedPlan")}
              tone={isListingOnly ? "info" : "success"}
              className={isListingOnly ? "text-[13px] sm:text-sm" : undefined}
            />
          </Link>
        </div>
        <p className="text-sm leading-relaxed text-body md:text-[15px]">
          {isListingOnly ? t("listingOnlySubtitle") : t("managedSubtitle")}
        </p>
      </div>

      <div
        className={cn(
          "grid w-full grid-cols-2 gap-2.5 xl:flex xl:w-auto xl:shrink-0 xl:items-center",
          isListingOnly ? "sm:grid-cols-3" : "sm:grid-cols-4",
        )}
      >
        {quickActions.map(({ label, href, icon: Icon, primary }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              buttonVariants({ variant: primary ? "default" : "outline" }),
              "h-10 w-full min-w-0 justify-center gap-2 rounded-none px-3 font-semibold whitespace-nowrap xl:w-auto xl:px-4",
              isListingOnly ? "text-[13px] sm:text-sm" : "text-xs",
              isListingOnly && primary && "col-span-2 sm:col-span-1",
            )}
          >
            <Icon aria-hidden="true" className="size-3.5 shrink-0" />
            <span className="truncate">{label}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
