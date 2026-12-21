"use client";

import { useTranslations } from "next-intl";
import SectionError from "@/components/shared/SectionError";
import SectionLoading from "@/components/shared/SectionLoading";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { useRenterProfile } from "@/hooks/query/renter.hooks";
import { formatRenterProfileAddress } from "@/utils/renter-core";

export function ProfileInfoForm() {
  const t = useTranslations("renter.settings.profile");
  const profileQ = useRenterProfile();

  if (profileQ.isLoading) return <SectionLoading message={t("loading")} />;
  if (profileQ.isError || !profileQ.data) {
    return (
      <SectionError
        message={t("loadError")}
        onRetry={() => void profileQ.refetch()}
      />
    );
  }

  const profile = profileQ.data;
  const formattedAddress = formatRenterProfileAddress(profile);
  const fields = [
    { key: "name", label: t("fullName"), value: profile.name },
    { key: "email", label: t("email"), value: profile.email },
    {
      key: "phone",
      label: t("phone"),
      value: profile.phoneNumber || t("notProvided"),
    },
    {
      key: "country",
      label: t("country"),
      value: profile.country || t("notProvided"),
    },
    {
      key: "location",
      label: t("address"),
      value: formattedAddress || t("notProvided"),
      fullWidth: true,
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 border border-line bg-white p-4">
        <div className="flex min-w-0 items-center gap-4">
          <UserAvatar
            src={profile.image}
            name={profile.name}
            className="size-16"
          />
          <div className="min-w-0">
            <div className="truncate text-sm font-bold text-ink">
              {profile.name}
            </div>
            <p className="truncate text-sm text-body">{profile.email}</p>
          </div>
        </div>
        <StatusBadge label={t("readOnlyBadge")} tone="neutral" />
      </div>

      <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {fields.map((field) => (
          <div
            key={field.key}
            className={`border border-line bg-white p-3.5${field.fullWidth ? " sm:col-span-2" : ""}`}
          >
            <dt className="text-[13px] font-semibold uppercase tracking-wider text-faint">
              {field.label}
            </dt>
            <dd className="mt-1 break-words text-sm font-medium text-ink">
              {field.value}
            </dd>
          </div>
        ))}
      </dl>

      <p className="border border-line bg-surface px-3.5 py-2.5 text-sm text-body">
        {t("readOnlyNotice")}
      </p>
    </div>
  );
}
