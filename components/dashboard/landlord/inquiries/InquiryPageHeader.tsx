import Link from "next/link";
import { useTranslations } from "next-intl";
import { Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";

export function InquiryPageHeader() {
  const t = useTranslations("landlord.inquiries");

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
      </div>
    </div>
  );
}
