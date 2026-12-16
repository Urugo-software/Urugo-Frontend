import { useQuery } from "@tanstack/react-query";

import { loadAuthSession, AUTH_SESSION_QUERY_KEY } from "@/services/auth.service";

export interface UseAuthSessionOptions {
  enabled?: boolean;
  refetchOnWindowFocus?: boolean;
  skipAuthRefresh?: boolean;
}

export function useAuthSession(options?: UseAuthSessionOptions) {
  const skipAuthRefresh = options?.skipAuthRefresh ?? false;
  return useQuery({
    queryKey: AUTH_SESSION_QUERY_KEY,
    queryFn: () =>
      loadAuthSession(skipAuthRefresh ? { skipAuthRefresh: true } : undefined),
    enabled: options?.enabled ?? true,
    staleTime: 30_000,
    retry: false,
    refetchOnWindowFocus: options?.refetchOnWindowFocus ?? true,
  });
}
