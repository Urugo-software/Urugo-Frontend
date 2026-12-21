"use client";

import Link from "next/link";
import { Mail, MessageSquare, Phone } from "lucide-react";
import { useTranslations } from "next-intl";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import CardHeader from "./CardHeader";

interface Props {
  name: string;
  phone?: string | null;
  email?: string | null;
}

export function LandlordContactCard({ name, phone, email }: Props) {
  const t = useTranslations("renter.property.landlordCard");
  const displayName = name.trim() || t("pendingName");
  const cleanPhone = phone?.trim() || null;
  const cleanEmail = email?.trim() || null;

  return (
    <div className="flex flex-col justify-between border border-line bg-white p-5 shadow-2xs">
      <div>
        <CardHeader title={t("title")} />
        <div className="flex items-start gap-4">
          <UserAvatar name={displayName} className="size-12 text-sm" />
          <div className="min-w-0 space-y-2">
            <div className="text-base font-bold text-ink">{displayName}</div>
            {cleanPhone ? (
              <a
                href={`tel:${cleanPhone.replace(/\s+/g, "")}`}
                className="flex items-center gap-2 text-sm text-body hover:text-ink hover:underline"
              >
                <Phone aria-hidden="true" className="size-4 text-faint" />
                <span>{cleanPhone}</span>
              </a>
            ) : null}
            {cleanEmail ? (
              <a
                href={`mailto:${cleanEmail}`}
                className="flex items-center gap-2 text-sm text-body hover:text-ink hover:underline"
              >
                <Mail aria-hidden="true" className="size-4 text-faint" />
                <span className="truncate">{cleanEmail}</span>
              </a>
            ) : null}
            {!cleanPhone && !cleanEmail ? (
              <p className="text-sm text-body">{t("contactViaMessages")}</p>
            ) : null}
          </div>
        </div>
      </div>

      <div className="mt-5 border-t border-line pt-4">
        <Link
          href="/renter/messages"
          className={cn(
            buttonVariants({ variant: "outline" }),
            "h-9 w-full rounded-none text-sm font-semibold",
          )}
        >
          <MessageSquare aria-hidden="true" className="size-4" />
          {t("messageLandlord")}
        </Link>
      </div>
    </div>
  );
}
