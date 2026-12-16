import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useTransition } from "react";
import toast from "react-hot-toast";

import type { GoogleAuthInput } from "@/api/auth.api";
import { AUTH_SESSION_QUERY_KEY, loginWithGoogle } from "@/services/auth.service";
import {
  readWorkspacePreference,
  resolvePostLoginRoute,
} from "@/utils/workspace-roles";

export function useGoogleAuth() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const tLogin = useTranslations("auth.login");
  const [isNavigating, startNavigation] = useTransition();

  const mutation = useMutation({
    mutationFn: (input: GoogleAuthInput) => loginWithGoogle(input),
    onSuccess: (user) => {
      queryClient.setQueryData(AUTH_SESSION_QUERY_KEY, user);
      toast.success(tLogin("signInSuccess"));
      const nextPath =
        typeof window !== "undefined"
          ? new URLSearchParams(window.location.search).get("next")
          : null;
      const preferredWorkspace = readWorkspacePreference(user.id);
      const destination = resolvePostLoginRoute(user, { nextPath, preferredWorkspace });
      startNavigation(() => router.replace(destination));
    },
    onError: (error) => {
      toast.error(error.message || tLogin("signInErrorFallback"));
    },
  });

  return { ...mutation, isNavigating };
}
