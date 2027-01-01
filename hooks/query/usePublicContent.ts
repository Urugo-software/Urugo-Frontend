"use client";

import { useQuery } from "@tanstack/react-query";
import {
  publicContentApi,
  type PublicFaqAudience,
  type PublicFaqLocale,
} from "@/lib/api/public-content.api";

export const PUBLIC_CONTENT_QUERY_KEY = ["public-content"] as const;
export const PUBLIC_FAQS_QUERY_KEY = ["public-faqs"] as const;

export function usePublicContent() {
  return useQuery({
    queryKey: PUBLIC_CONTENT_QUERY_KEY,
    queryFn: publicContentApi.getContent,
    staleTime: 60_000,
    refetchOnWindowFocus: true,
    retry: 1,
  });
}

export function usePublicFaqs(
  audience?: PublicFaqAudience,
  locale: PublicFaqLocale = "en",
) {
  return useQuery({
    queryKey: [...PUBLIC_FAQS_QUERY_KEY, locale, audience ?? "ALL_LIST"] as const,
    queryFn: () => publicContentApi.getFaqs(audience, locale),
    staleTime: 60_000,
    refetchOnWindowFocus: true,
    retry: 1,
  });
}
