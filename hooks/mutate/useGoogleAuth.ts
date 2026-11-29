import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useTransition } from "react";
import toast from "react-hot-toast";

import type { GoogleAuthInput } from "@/api/auth.api";
import { AUTH_SESSION_QUERY_KEY, loginWithGoogle } from "@/services/auth.service";
import { getPostLoginRoute } from "@/utils/auth-helpers";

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
      startNavigation(() => router.replace(getPostLoginRoute(user.role)));
    },
    onError: (error) => {
      toast.error(error.message || tLogin("signInErrorFallback"));
    },
  });

  return { ...mutation, isNavigating };
}
