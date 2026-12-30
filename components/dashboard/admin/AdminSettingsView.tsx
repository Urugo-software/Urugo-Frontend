"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLiveAdminSettingsQuery, useUpdateAdminSettingsMutation } from "@/hooks/query/admin-platform.hooks";
import { AdminQueryState } from "./shared/AdminQueryState";
import { AdminShellSection } from "./shared/AdminShellSection";

export function AdminSettingsView() {
  const t = useTranslations("admin.settings");
  const tL = useTranslations("admin.live");
  const query = useLiveAdminSettingsQuery();
  const updateMutation = useUpdateAdminSettingsMutation();
  const [edits, setEdits] = useState<Record<string, string>>({});

  if (query.isLoading || query.isError || !query.data) {
    return (
      <AdminShellSection title={t("title")} description={t("description")}>
        <AdminQueryState isLoading={query.isLoading} isError={query.isError || !query.data} onRetry={() => void query.refetch()} />
      </AdminShellSection>
    );
  }

  const getValue = (key: string) => {
    if (key in edits) return edits[key];
    return query.data.items.find((r) => r.key === key)?.value ?? "";
  };

  const handleSave = () => {
    const items = query.data.allowedKeys
      .map((key) => ({ key, value: getValue(key).trim() }))
      .filter((entry) => entry.value.length > 0);
    if (items.length === 0) {
      toast.error(tL("settingsMinOne"));
      return;
    }
    void updateMutation
      .mutateAsync(items)
      .then(() => { setEdits({}); toast.success(tL("settingsSaved")); })
      .catch((err) => toast.error(err instanceof Error ? err.message : tL("settingsSaveFailed")));
  };

  return (
    <AdminShellSection
      title={t("title")}
      description={t("description")}
      action={
        <Button type="button" disabled={updateMutation.isPending} onClick={handleSave} className="h-9 rounded-none bg-brand px-4 text-xs font-semibold text-white">
          {tL("saveSettings")}
        </Button>
      }
    >
      <div className="divide-y divide-line border border-line bg-white shadow-2xs">
        {query.data.allowedKeys.map((key) => {
          const existing = query.data.items.find((r) => r.key === key);
          return (
            <div key={key} className="grid grid-cols-1 gap-2 p-4 sm:grid-cols-[260px_minmax(0,1fr)] sm:items-center">
              <div>
                <label htmlFor={`setting-${key}`} className="block text-xs font-semibold text-ink">{key}</label>
                {existing?.updatedAt ? (
                  <p className="text-[11px] text-faint">{tL("updatedBy", { date: new Date(existing.updatedAt).toLocaleDateString(), actor: existing.updatedBy ?? "—" })}</p>
                ) : null}
              </div>
              <Input
                id={`setting-${key}`}
                value={getValue(key)}
                onChange={(e) => setEdits((prev) => ({ ...prev, [key]: e.target.value }))}
                className="h-9 rounded-none border-line bg-white text-sm"
              />
            </div>
          );
        })}
      </div>
    </AdminShellSection>
  );
}
