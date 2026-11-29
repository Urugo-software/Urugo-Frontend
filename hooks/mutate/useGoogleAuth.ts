import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import toast from "react-hot-toast";

import type { GoogleAuthInput } from "@/api/auth.api";
import { AUTH_SESSION_QUERY_KEY, loginWithGoogle } from "@/services/auth.service";
import { getPostLoginRoute } from "@/utils/auth-helpers";

export function useGoogleAuth() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const tLogin = useTranslations("auth.login");

  const mutation = useMutation({
    mutationFn: (input: GoogleAuthInput) => loginWithGoogle(input),
    onSuccess: (user) => {
      queryClient.setQueryData(AUTH_SESSION_QUERY_KEY, user);
      toast.success(tLogin("signInSuccess"));
      router.replace(getPostLoginRoute(user.role));
    },
    onError: (error) => {
      toast.error(error.message || tLogin("signInErrorFallback"));
    },
  });

  return mutation;
}
