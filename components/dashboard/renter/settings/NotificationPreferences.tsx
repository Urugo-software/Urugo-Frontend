"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { NotificationPreferenceItem } from "./NotificationPreferenceItem";
import { useRenterNotificationPreferences, useUpdateRenterNotificationPreferences } from "@/hooks/query/renter-notification-preferences.hooks";

type NotificationPreferenceValues = {
  rentDueEmail: boolean;
  leaseEmail: boolean;
};

const PREFERENCE_ITEMS = [
  {
    key: "rentDueEmail",
    labelKey: "items.rentDue.label",
    descriptionKey: "items.rentDue.description",
  },
  {
    key: "leaseEmail",
    labelKey: "items.lease.label",
    descriptionKey: "items.lease.description",
  },
];

export function NotificationPreferences() {
  const t = useTranslations("renter.settings.notifications");
  const { data: preferences, isLoading, error } = useRenterNotificationPreferences();
  const updateMutation = useUpdateRenterNotificationPreferences();

  const {
    control,
    handleSubmit,
    reset,
    formState: { isDirty },
  } = useForm<NotificationPreferenceValues>({
    defaultValues: {
      rentDueEmail: true,
      leaseEmail: true,
    },
  });

  // Update form when preferences load from API
  useEffect(() => {
    if (preferences) {
      reset({
        rentDueEmail: preferences.rentDueEmail,
        leaseEmail: preferences.leaseEmail,
      });
    }
  }, [preferences, reset]);

  const onSubmit = async (values: NotificationPreferenceValues) => {
    try {
      await updateMutation.mutateAsync(values);
      reset(values);
      toast.success(t("savedToast"));
    } catch {
      toast.error(t("errorToast"));
    }
  };

  // Show loading state
  if (isLoading) {
    return (
      <div className="space-y-4">
        {PREFERENCE_ITEMS.map((item) => (
          <div key={item.key} className="animate-pulse border border-line bg-slate-100 p-4">
            <div className="h-4 w-32 bg-slate-200 rounded"></div>
            <div className="mt-2 h-3 w-48 bg-slate-200 rounded"></div>
          </div>
        ))}
      </div>
    );
  }

  // Show error state
  if (error) {
    return (
      <div className="rounded border border-red-300 bg-red-50 p-4 text-sm text-red-700">
        {t("errorToast")}
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {PREFERENCE_ITEMS.map((item) => (
        <NotificationPreferenceItem
          key={item.key}
          keyName={item.key}
          labelKey={item.labelKey}
          descriptionKey={item.descriptionKey}
          label={t(item.labelKey)}
          description={t(item.descriptionKey)}
          control={control}
        />
      ))}

      <div className="pt-1">
        <Button
          type="submit"
          disabled={!isDirty || updateMutation.isPending}
          className="cursor-pointer rounded-none px-6"
        >
          {updateMutation.isPending ? t("savingButton") : t("saveButton")}
        </Button>
      </div>
    </form>
  );
}
