"use client";

import { useTranslations } from "next-intl";
import { Phone, ShieldCheck } from "lucide-react";

import type { Landlord } from "@/types/properties";
import { toTelHref } from "@/utils/phone";

interface LandlordCardProps {
  landlord: Landlord;
}

export default function LandlordCard({ landlord }: LandlordCardProps) {
  const t = useTranslations("properties.details.landlord");
  const telHref = toTelHref(landlord.phone);

  return (
    <div className="flex items-start gap-3">
      <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-brand-tint text-sm font-bold text-brand">
        {landlord.initials}
      </div>

      <div className="min-w-0">
        <div className="flex items-center gap-1.5 text-[14.5px] font-bold text-ink">
          <span className="truncate">{landlord.name}</span>
          {landlord.isVerified && (
            <ShieldCheck
              aria-label={t("verifiedLandlord")}
              className="size-4 shrink-0 text-brand"
            />
          )}
        </div>

        <div className="text-[12.5px] text-body">
          {landlord.isVerified ? t("verifiedLandlord") : t("propertyOwner")}
        </div>

        {telHref && landlord.phone && (
          <a
            href={telHref}
            className="mt-1 inline-flex items-center gap-1.5 text-[13px] font-medium text-brand-blue transition-colors hover:text-brand hover:underline"
          >
            <Phone aria-hidden="true" className="size-3.5 shrink-0" />
            <span>{landlord.phone}</span>
          </a>
        )}
      </div>
    </div>
  );
}
