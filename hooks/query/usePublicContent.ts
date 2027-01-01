"use client";

import { useQuery } from "@tanstack/react-query";
import { publicContentApi } from "@/lib/api/public-content.api";

export const PUBLIC_CONTENT_QUERY_KEY = ["public-content"] as const;

export function usePublicContent() {
  return useQuery({
    queryKey: PUBLIC_CONTENT_QUERY_KEY,
    queryFn: publicContentApi.getContent,
    staleTime: 60_000,
    refetchOnWindowFocus: true,
    retry: 1,
  });
}
