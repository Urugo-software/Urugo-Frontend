import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useTransition } from "react";
import toast from "react-hot-toast";

import { loginWithPassword, AUTH_SESSION_QUERY_KEY } from "@/services/auth.service";
import {
  readWorkspacePreference,
  resolvePostLoginRoute,
} from "@/utils/workspace-roles";

export function useLogin() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const t = useTranslations("auth.login");
  const [isNavigating, startNavigation] = useTransition();

  const { isPending, mutate, isError, error } = useMutation({
    mutationFn: loginWithPassword,
    onSuccess: (user) => {
      queryClient.setQueryData(AUTH_SESSION_QUERY_KEY, user);
      toast.success(t("signInSuccess"));
      const nextPath =
        typeof window !== "undefined"
          ? new URLSearchParams(window.location.search).get("next")
          : null;
      const preferredWorkspace = readWorkspacePreference(user.id);
      const destination = resolvePostLoginRoute(user, { nextPath, preferredWorkspace });
      startNavigation(() => router.replace(destination));
    },
    onError: (error) => {
      toast.error(error.message || t("signInErrorFallback"));
    },
  });
  return { isPending, isNavigating, mutate, isError, error };
}
