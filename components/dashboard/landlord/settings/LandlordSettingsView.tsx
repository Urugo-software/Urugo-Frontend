"use client";

import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Globe } from "lucide-react";
import { useTranslations } from "next-intl";
import { LanguageSwitcher } from "@/components/shared/LanguageSwitcher";
import { useLandlordWorkspace } from "@/store/landlord-workspace.store";
import { SETTINGS_TABS } from "./settings-config";

export function LandlordSettingsView() {
  const t = useTranslations("landlord.settings");
  const tCommon = useTranslations("common");
  const searchParams = useSearchParams();
  const serviceMode = useLandlordWorkspace((s) => s.serviceMode);
  const visibleTabs =
    serviceMode === "listing_only"
      ? SETTINGS_TABS.filter((tab) => !tab.managedOnly)
      : SETTINGS_TABS;

  const requestedTab = searchParams.get("tab");
  const [manualSelection, setManualSelection] = useState<{ param: string | null; tabId: string } | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const activeTabId = manualSelection && manualSelection.param === requestedTab
    ? manualSelection.tabId
    : (visibleTabs.find((tab) => tab.id === requestedTab)?.id ?? "profile");
  const setActiveTabId = (tabId: string) => setManualSelection({ param: requestedTab, tabId });

  useEffect(() => () => { if (timerRef.current) clearTimeout(timerRef.current); }, []);

  const handleSave = () => {
    setIsSaved(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setIsSaved(false), 3000);
  };

  const activeTab = visibleTabs.find((tab) => tab.id === activeTabId) || visibleTabs[0];
  const ActiveComponent = activeTab.component;

  return (
    <div className="min-h-0 flex-1 overflow-y-auto p-4 pb-16 sm:p-8 sm:pb-20 md:p-10 md:pb-24">
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="min-w-0 space-y-1.5">
            <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">{t("title")}</h1>
            <p className="text-sm leading-relaxed text-body md:text-[15px]">{t("subtitle")}</p>
          </div>
          {isSaved && (
            <div role="status" aria-live="polite" className="inline-flex w-fit items-center gap-2 border border-emerald-200 bg-emerald-50/80 px-3.5 py-2 text-xs font-semibold text-emerald-800">
              <CheckCircle2 aria-hidden="true" className="size-4 shrink-0" />
              <span>{t("changesSaved")}</span>
            </div>
          )}
        </header>

        <section aria-labelledby="landlord-language-heading" className="flex flex-col justify-between gap-4 border border-line bg-white p-4 shadow-2xs sm:flex-row sm:items-center sm:p-5">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex size-9 shrink-0 items-center justify-center border border-line bg-surface/60 text-brand-blue">
              <Globe aria-hidden="true" className="size-4" />
            </div>
            <div className="min-w-0 space-y-0.5">
              <h2 id="landlord-language-heading" className="text-sm font-bold tracking-tight text-ink">{t("languageSection.title")}</h2>
              <p className="text-[13px] leading-relaxed text-body">{tCommon("language.savedNote")}</p>
            </div>
          </div>
          <LanguageSwitcher variant="full" shape="square" className="w-full sm:w-auto [&>button]:flex-1 sm:[&>button]:flex-none" />
        </section>

        <div className="grid min-h-[540px] grid-cols-1 border border-line bg-white shadow-2xs lg:grid-cols-[256px_minmax(0,1fr)]">
          <nav role="tablist" aria-label={t("sectionsAria")} className="flex gap-1 overflow-x-auto border-b border-line bg-surface/50 px-2 pt-2 lg:flex-col lg:gap-1 lg:overflow-visible lg:border-b-0 lg:border-r lg:p-3">
            {visibleTabs.map(({ id, icon: Icon }) => {
              const selected = activeTab.id === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveTabId(id)}
                  className={`flex shrink-0 cursor-pointer items-center gap-2.5 whitespace-nowrap border-b-2 px-3.5 py-2.5 text-left text-[13px] transition-colors lg:w-full lg:border-b-0 lg:border-l-2 lg:px-3.5 lg:py-3 lg:text-sm ${
                    selected
                      ? "border-brand-blue bg-white font-semibold text-brand-blue lg:bg-brand-tint/50"
                      : "border-transparent font-medium text-body hover:bg-white/70 hover:text-ink lg:hover:bg-surface"
                  }`}
                >
                  <Icon aria-hidden="true" className="size-4 shrink-0" />
                  <span>{t(`tabs.${id}`)}</span>
                </button>
              );
            })}
          </nav>

          <div role="tabpanel" className="min-w-0 p-5 sm:p-7 lg:p-9">
            <ActiveComponent onSave={handleSave} />
          </div>
        </div>
      </div>
    </div>
  );
}
