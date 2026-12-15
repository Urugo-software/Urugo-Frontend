"use client";

import type { UseFormResetField } from "react-hook-form";
import toast from "react-hot-toast";
import type {
  LandlordContactVisibilityDto,
  LandlordProfileDto,
  UpdateLandlordProfilePayload,
} from "@/lib/api/landlord-account.api";
import { extractApiErrorMessage } from "@/utils/rental-debt";

export interface ProfileFormValues {
  name: string;
  phoneNumber: string;
  showPublicContact: boolean;
}

type Translate = (key: string) => string;

interface Options {
  profile: LandlordProfileDto;
  visibility: LandlordContactVisibilityDto;
  saveProfile: (payload: UpdateLandlordProfilePayload) => Promise<LandlordProfileDto>;
  saveVisibility: (show: boolean) => Promise<LandlordContactVisibilityDto>;
  resetField: UseFormResetField<ProfileFormValues>;
  t: Translate;
  onSave: () => void;
}

/**
 * Saves profile and contact visibility independently. Each successful part becomes the new
 * form baseline, so a failed part stays dirty and a retry only resubmits what actually failed.
 */
export function createProfileSubmit(opts: Options) {
  const { profile, visibility, saveProfile, saveVisibility, resetField, t, onSave } = opts;

  return async (vals: ProfileFormValues) => {
    const name = vals.name.trim();
    const phoneNumber = vals.phoneNumber.trim();
    const payload: UpdateLandlordProfilePayload = {};
    if (name !== profile.name) payload.name = name;
    if (phoneNumber !== (profile.phoneNumber ?? "")) payload.phoneNumber = phoneNumber;
    const profileChanged = Object.keys(payload).length > 0;
    const visibilityChanged = vals.showPublicContact !== visibility.showPublicContact;

    const [profileResult, visibilityResult] = await Promise.allSettled([
      profileChanged ? saveProfile(payload) : Promise.resolve(null),
      visibilityChanged ? saveVisibility(vals.showPublicContact) : Promise.resolve(null),
    ]);

    if (profileResult.status === "fulfilled" && profileResult.value) {
      resetField("name", { defaultValue: profileResult.value.name });
      resetField("phoneNumber", { defaultValue: profileResult.value.phoneNumber ?? "" });
    }
    if (visibilityResult.status === "fulfilled" && visibilityResult.value) {
      resetField("showPublicContact", { defaultValue: visibilityResult.value.showPublicContact });
    }

    const profileFailed = profileResult.status === "rejected";
    const visibilityFailed = visibilityResult.status === "rejected";
    if (!profileFailed && !visibilityFailed) {
      toast.success(t("toastSaved"));
      onSave();
      return;
    }
    if (profileFailed && visibilityFailed) {
      toast.error(extractApiErrorMessage(profileResult.reason, t("saveError")));
    } else if (profileFailed && visibilityChanged) {
      toast.error(t("partialProfileFailed"));
    } else if (visibilityFailed && profileChanged) {
      toast.error(t("partialVisibilityFailed"));
    } else {
      const reason = profileFailed ? profileResult.reason : (visibilityResult as PromiseRejectedResult).reason;
      toast.error(extractApiErrorMessage(reason, t("saveError")));
    }
  };
}
