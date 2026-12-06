"use client";

import Link from "next/link";
import { ArrowLeft, FilePlus2, UserX } from "lucide-react";
import { useTranslations } from "next-intl";
import { EmptyStateBox } from "@/components/shared/EmptyStateBox";
import SectionLoading from "@/components/shared/SectionLoading";
import { Button, buttonVariants } from "@/components/ui/button";
import { useLandlordRenter } from "@/hooks/query/landlord-renters.hooks";
import { cn } from "@/lib/utils";
import { getLandlordRenterErrorStatus } from "@/utils/landlord-renter-error";
import { RenterDetailHeader } from "./RenterDetailHeader";
import { RenterLeasesSection } from "./RenterLeasesSection";
import { RenterObligationBanner } from "./RenterObligationBanner";

export function RenterDetailView({ renterId }: { renterId: string }) {
  const t = useTranslations("landlord.renters");
  const renterQuery = useLandlordRenter(renterId);

  if (renterQuery.isLoading) {
    return (
      <main className="min-h-0 flex-1 overflow-y-auto bg-surface/30 p-4 pb-16 sm:p-8 md:p-10">
        <SectionLoading message={t("detail.loading")} />
      </main>
    );
  }

  if (renterQuery.isError && getLandlordRenterErrorStatus(renterQuery.error) === 404) {
    return (
      <main className="min-h-0 flex-1 space-y-6 overflow-y-auto bg-surface/30 p-4 pb-16 sm:p-8 md:p-10">
        <EmptyStateBox
          icon={UserX}
          title={t("detail.notFoundTitle")}
          description={t("detail.notFoundDesc")}
          action={
            <Link href="/landlord/renters" className={cn(buttonVariants({ variant: "outline" }), "rounded-none")}>
              {t("backToRenters")}
            </Link>
          }
        />
      </main>
    );
  }

  if (renterQuery.isError || !renterQuery.data) {
    return (
      <main className="min-h-0 flex-1 space-y-6 overflow-y-auto bg-surface/30 p-4 pb-16 sm:p-8 md:p-10">
        <div role="alert" className="border border-rose-200 bg-rose-50 p-6 text-sm text-rose-800">
          <p>{t("detail.loadError")}</p>
          <Button type="button" variant="outline" className="mt-3 rounded-none" onClick={() => renterQuery.refetch()}>
            {t("detail.retry")}
          </Button>
        </div>
      </main>
    );
  }

  const renter = renterQuery.data;

  return (
    <main className="min-h-0 flex-1 space-y-6 overflow-y-auto bg-surface/30 p-4 pb-16 sm:p-8 sm:pb-20 md:p-10 md:pb-24">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/landlord/renters" className="inline-flex items-center gap-2 text-sm font-semibold text-body transition-colors hover:text-ink">
          <ArrowLeft aria-hidden="true" className="size-4" />
          <span>{t("backToRenters")}</span>
        </Link>
        <Link
          href={`/landlord/renters/add?renterId=${encodeURIComponent(renter.id)}`}
          className={cn(buttonVariants({ variant: "default" }), "h-9 gap-2 rounded-none bg-ink px-4 text-xs font-semibold text-white hover:bg-black")}
        >
          <FilePlus2 aria-hidden="true" className="size-3.5" />
          <span>{t("detail.startTenancy")}</span>
        </Link>
      </div>

      <RenterDetailHeader renter={renter} />
      <RenterObligationBanner obligationStatus={renter.obligationStatus} />
      <RenterLeasesSection leases={renter.leases} />
    </main>
  );
}
