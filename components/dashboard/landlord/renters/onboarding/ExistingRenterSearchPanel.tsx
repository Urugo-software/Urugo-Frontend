import { useState } from "react";
import { ArrowRight, Search, Users } from "lucide-react";
import { useTranslations } from "next-intl";
import { EmptyStateBox } from "@/components/shared/EmptyStateBox";
import SectionLoading from "@/components/shared/SectionLoading";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLandlordRenters } from "@/hooks/query/landlord-renters.hooks";

interface ExistingRenterSearchPanelProps {
  onSelectRenter: (renterId: string) => void;
}

export function ExistingRenterSearchPanel({ onSelectRenter }: ExistingRenterSearchPanelProps) {
  const t = useTranslations("landlord.renters.onboarding.existingRenter");
  const [search, setSearch] = useState("");
  const query = useLandlordRenters({ page: 1, limit: 15, search: search.trim() || undefined });
  const renters = query.data?.renters ?? [];

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-3 size-4 text-faint" />
        <Input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t("searchPlaceholder")}
          aria-label={t("searchPlaceholder")}
          className="h-10 rounded-none border-line pl-9 text-xs"
        />
      </div>

      {query.isLoading ? (
        <SectionLoading message={t("loading")} />
      ) : query.isError ? (
        <div role="alert" className="border border-rose-200 bg-rose-50 p-4 text-xs text-rose-800">
          <p>{t("loadError")}</p>
          <Button type="button" variant="outline" onClick={() => void query.refetch()} className="mt-2 h-8 rounded-none text-xs">
            {t("retry")}
          </Button>
        </div>
      ) : renters.length === 0 ? (
        <EmptyStateBox icon={Users} title={t("emptyTitle")} description={t("emptyDesc")} />
      ) : (
        <ul className="divide-y divide-line border border-line">
          {renters.map((renter) => (
            <li key={renter.id} className="flex flex-wrap items-center justify-between gap-3 bg-white p-4">
              <div className="min-w-0 space-y-0.5 text-xs">
                <p className="font-bold text-ink">{renter.name}</p>
                <p className="text-body">
                  {renter.phone}{renter.email ? ` · ${renter.email}` : ""}
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                onClick={() => onSelectRenter(renter.id)}
                className="h-8 gap-1.5 rounded-none text-xs font-semibold"
              >
                <span>{t("selectBtn")}</span>
                <ArrowRight aria-hidden="true" className="size-3.5" />
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
