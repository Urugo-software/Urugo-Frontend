import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import toast from "react-hot-toast";

import type { ActivateLandlordPayload } from "@/api/auth.api";
import { toLandlordServiceMode } from "@/mappers/landlord-plan.mapper";
import {
  activateLandlordRole,
  AUTH_SESSION_QUERY_KEY,
} from "@/services/auth.service";
import { useLandlordWorkspace } from "@/store/landlord-workspace.store";
import { isLandlordCacheQueryKey } from "@/utils/landlord-activation";
import { writeWorkspacePreference } from "@/utils/workspace-roles";

export function useActivateLandlordRole() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const t = useTranslations("renter.settings.landlordActivation");

  return useMutation({
    mutationFn: (payload: ActivateLandlordPayload) => activateLandlordRole(payload),
    onSuccess: (result) => {
      queryClient.setQueryData(AUTH_SESSION_QUERY_KEY, result.user);
      const serviceMode = toLandlordServiceMode(result.user.selectedLandlordPlan);
      if (serviceMode) {
        useLandlordWorkspace.getState().setServiceMode(serviceMode);
      }
      writeWorkspacePreference(result.user.id, "LANDLORD");
      void queryClient.invalidateQueries({
        predicate: (query) => isLandlordCacheQueryKey(query.queryKey),
        refetchType: "none",
      });
      toast.success(
        result.outcome === "ALREADY_ACTIVE" ? t("alreadyActiveToast") : t("activatedToast"),
      );
      router.push("/landlord");
    },
  });
}
