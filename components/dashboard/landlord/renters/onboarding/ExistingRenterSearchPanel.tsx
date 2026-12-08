import { useState } from "react";
import { motion } from "framer-motion";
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
      <div className="relative max-w-xl">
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
        <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {renters.map((renter) => (
            <li key={renter.id} className="flex items-center justify-between gap-3 border border-line bg-white p-4 transition-colors hover:border-ink/40">
              <div className="min-w-0 space-y-0.5 text-xs">
                <p className="truncate font-bold text-ink">{renter.name}</p>
                <p className="font-mono text-body">{renter.phone}</p>
              </div>
              <motion.div whileHover={{ x: 2 }} whileTap={{ scale: 0.98 }}>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => onSelectRenter(renter.id)}
                  className="group h-8 cursor-pointer gap-1.5 rounded-none border-line text-xs font-semibold hover:border-ink"
                >
                  <span>{t("selectBtn")}</span>
                  <ArrowRight aria-hidden="true" className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                </Button>
              </motion.div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
