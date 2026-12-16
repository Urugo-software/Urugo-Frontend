"use client";

import { useTranslations } from "next-intl";

import { useAuthSession } from "@/hooks/query/useAuthSession";
import { canActivateLandlord } from "@/utils/workspace-roles";
import { ActivateLandlordForm } from "./ActivateLandlordForm";
import { SettingsSection } from "./SettingsSection";

export function ActivateLandlordSection() {
  const t = useTranslations("renter.settings.sections");
  const { data: sessionUser } = useAuthSession();

  if (!canActivateLandlord(sessionUser) || !sessionUser) {
    return null;
  }

  return (
    <SettingsSection
      title={t("landlordTitle")}
      description={t("landlordDesc")}
    >
      <div className="border border-line bg-white p-5">
        <ActivateLandlordForm user={sessionUser} variant="settings" />
      </div>
    </SettingsSection>
  );
}
