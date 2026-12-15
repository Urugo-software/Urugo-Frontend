"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  useLandlordContactVisibility,
  useLandlordProfile,
} from "@/hooks/query/landlord-account.hooks";
import { resolveInquiryContactVisibility } from "@/utils/landlord-inquiries";
import { InquiryContactMethods } from "./InquiryContactMethods";

export function InquiryPageHeader() {
  const t = useTranslations("landlord.inquiries");
  const profileQ = useLandlordProfile();
  const visibilityQ = useLandlordContactVisibility();

  const contactVisibility = resolveInquiryContactVisibility(profileQ, visibilityQ);

  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          {t("title")}
        </h1>
        <p className="mt-1 text-sm text-body md:text-[15px]">
          {t("subtitle")}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          nativeButton={false}
          render={<Link href="/landlord/viewings" />}
          className="cursor-pointer rounded-none text-xs"
        >
          <Calendar aria-hidden="true" className="size-3.5" />
          {t("viewingsLink")}
        </Button>
        {contactVisibility && (
          <InquiryContactMethods
            showPublicContact={contactVisibility.showPublicContact}
            phoneNumber={contactVisibility.phoneNumber}
            email={contactVisibility.email}
            labels={{
              settings: t("contactVisibilityLabel"),
              phone: t("channelPhone"),
              email: t("channelEmail"),
              platformOnly: t("platformOnly"),
            }}
          />
        )}
      </div>
    </div>
  );
}
