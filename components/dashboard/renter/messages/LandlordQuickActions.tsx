"use client";

import { Phone } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";

export function LandlordQuickActions({ phone }: { phone: string }) {
  const t = useTranslations("renter.messages");

  return (
    <div className="flex flex-col gap-2.5 border-t border-line pt-5">
      <a href={`tel:${phone}`} className="w-full">
        <Button
          type="button"
          className="h-10 w-full cursor-pointer justify-center gap-2 rounded-none"
        >
          <Phone aria-hidden="true" className="size-4" />
          {t("callLandlord")}
        </Button>
      </a>
    </div>
  );
}
