import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import toast from "react-hot-toast";

import { logoutUserService } from "@/api/auth.api";
import { toUserFacingApiError } from "@/lib/api-error";
import { clearWorkspacePreference } from "@/utils/workspace-roles";

export function useLogout() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const t = useTranslations("auth.login");

  return useMutation({
    mutationFn: logoutUserService,
    onSuccess: () => {
      clearWorkspacePreference();
      queryClient.clear();
      toast.success(t("signOutSuccess"));
      router.replace("/auth/sign-in");
    },
    onError: (error: unknown) =>
      toast.error(toUserFacingApiError(error, t("signOutError")).message),
  });
}
