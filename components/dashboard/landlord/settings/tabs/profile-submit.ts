"use client";

import type { UseFormResetField } from "react-hook-form";
import toast from "react-hot-toast";
import type {
  LandlordProfileDto,
  UpdateLandlordProfilePayload,
} from "@/lib/api/landlord-account.api";
import { extractApiErrorMessage } from "@/utils/rental-debt";

export interface ProfileFormValues {
  name: string;
  phoneNumber: string;
}

type Translate = (key: string) => string;

interface Options {
  profile: LandlordProfileDto;
  saveProfile: (payload: UpdateLandlordProfilePayload) => Promise<LandlordProfileDto>;
  resetField: UseFormResetField<ProfileFormValues>;
  t: Translate;
  onSave: () => void;
}

export function createProfileSubmit(opts: Options) {
  const { profile, saveProfile, resetField, t, onSave } = opts;

  return async (vals: ProfileFormValues) => {
    const name = vals.name.trim();
    const phoneNumber = vals.phoneNumber.trim();
    const payload: UpdateLandlordProfilePayload = {};
    if (name !== profile.name) payload.name = name;
    if (phoneNumber !== (profile.phoneNumber ?? "")) payload.phoneNumber = phoneNumber;

    if (Object.keys(payload).length === 0) {
      toast.success(t("toastSaved"));
      onSave();
      return;
    }

    try {
      const updated = await saveProfile(payload);
      resetField("name", { defaultValue: updated.name });
      resetField("phoneNumber", { defaultValue: updated.phoneNumber ?? "" });
      toast.success(t("toastSaved"));
      onSave();
    } catch (reason) {
      toast.error(extractApiErrorMessage(reason, t("saveError")));
    }
  };
}
