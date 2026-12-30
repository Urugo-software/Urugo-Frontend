"use client";

import { useQueryClient } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { usePathname, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useEffect } from "react";
import { Swirling } from "@/components/swirling";

import { useAuthSession } from "@/hooks/query/useAuthSession";
import { AUTH_SESSION_QUERY_KEY } from "@/services/auth.service";
import { stashDelegationToken } from "@/utils/delegation-token-storage";
import {
  clearWorkspacePreference,
  isAuthorizedForPath,
  readWorkspacePreference,
  resolvePostLoginRoute,
} from "@/utils/workspace-roles";

export function AuthSessionGuard({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();
  const t = useTranslations("auth.session");
  const session = useAuthSession();
  const user = session.data;
  const authorized = user ? isAuthorizedForPath(user, pathname) : false;

  useEffect(() => {
    const onAuthExpired = () => {
      clearWorkspacePreference();
      queryClient.removeQueries({ queryKey: AUTH_SESSION_QUERY_KEY });
      router.replace(`/auth/sign-in?next=${encodeURIComponent(pathname)}`);
    };
    window.addEventListener("urugo:auth-expired", onAuthExpired);
    return () => window.removeEventListener("urugo:auth-expired", onAuthExpired);
  }, [pathname, queryClient, router]);

  useEffect(() => {
    if (!session.isError) return;
    if (session.error instanceof AxiosError && session.error.response?.status === 401) {
      const m = pathname.match(/^\/landlord\/delegations\/([^/]+)$/);
      if (m && typeof window !== "undefined" && window.location.hash.startsWith("#")) {
        const tok = new URLSearchParams(window.location.hash.slice(1)).get("token")?.trim();
        if (tok) {
          stashDelegationToken(m[1], tok);
          window.history.replaceState(null, "", window.location.pathname + window.location.search);
        }
      }
      router.replace(`/auth/sign-in?next=${encodeURIComponent(pathname)}`);
    }
  }, [pathname, router, session.error, session.isError]);

  useEffect(() => {
    if (user && !authorized) {
      const preferredWorkspace = readWorkspacePreference(user.id);
      router.replace(resolvePostLoginRoute(user, { preferredWorkspace }));
    }
  }, [authorized, router, user]);

  if (session.isPending || (user && !authorized)) {
    return (
      <div role="status" aria-busy="true" className="flex min-h-[40vh] items-center justify-center gap-2.5 text-sm text-body">
        <Swirling aria-hidden="true" className="size-8 shrink-0 text-brand" />
        <span>{user && !authorized ? t("redirecting") : t("checking")}</span>
      </div>
    );
  }

  if (session.isError) {
    const unauthorized = session.error instanceof AxiosError && session.error.response?.status === 401;
    return (
      <div role={unauthorized ? "status" : "alert"} className="grid min-h-[40vh] place-items-center p-6 text-center text-sm text-body">
        {unauthorized ? t("redirecting") : t("unavailable")}
      </div>
    );
  }

  return user && authorized ? <>{children}</> : null;
}
