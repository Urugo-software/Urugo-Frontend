"use client";

import { Controller, type Control } from "react-hook-form";

export interface NotificationPreferenceItemProps {
  keyName: string;
  labelKey: string;
  descriptionKey: string;
  label: string;
  description: string;
  control: Control<{ rentDueEmail: boolean; leaseEmail: boolean }>;
}

export function NotificationPreferenceItem({
  keyName,
  label,
  description,
  control,
}: NotificationPreferenceItemProps) {
  return (
    <Controller
      name={keyName as keyof { rentDueEmail: boolean; leaseEmail: boolean }}
      control={control}
      render={({ field }) => {
        const checked = Boolean(field.value);
        return (
          <div className="flex items-center justify-between gap-4 border border-line bg-white p-4">
            <div className="min-w-0">
              <div className="text-sm font-bold text-ink">{label}</div>
              <p className="mt-0.5 text-xs text-body">{description}</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-label={label}
              aria-checked={checked}
              onClick={() => field.onChange(!checked)}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center border transition-colors ${
                checked
                  ? "border-brand bg-brand"
                  : "border-line bg-slate-200"
              }`}
            >
              <span
                className={`inline-block size-4 bg-white shadow-xs transition-transform ${
                  checked ? "translate-x-5" : "translate-x-0.5"
                }`}
              />
            </button>
          </div>
        );
      }}
    />
  );
}
