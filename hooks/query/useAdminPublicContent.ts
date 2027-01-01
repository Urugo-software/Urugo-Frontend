"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  adminPublicContentApi,
  type CreateFaqPayload,
  type PublicFaqAudience,
  type UpdateAnnouncementPayload,
  type UpdateFaqPayload,
  type UpdateSupportContactsPayload,
} from "@/lib/api/admin-public-content.api";
import {
  PUBLIC_CONTENT_QUERY_KEY,
  PUBLIC_FAQS_QUERY_KEY,
} from "@/hooks/query/usePublicContent";

export const publicContentKeys = {
  all: ["admin-public-content"] as const,
  content: () => [...publicContentKeys.all, "content"] as const,
  faqsAll: () => [...publicContentKeys.all, "faqs"] as const,
  faqs: (audience?: PublicFaqAudience) =>
    [...publicContentKeys.all, "faqs", audience ?? "ALL_LIST"] as const,
};

export function useAdminPublicContent(enabled = true) {
  return useQuery({
    queryKey: publicContentKeys.content(),
    queryFn: adminPublicContentApi.getContent,
    enabled,
  });
}

export function useAdminPublicFaqs(audience?: PublicFaqAudience, enabled = true) {
  return useQuery({
    queryKey: publicContentKeys.faqs(audience),
    queryFn: () => adminPublicContentApi.listFaqs(audience),
    enabled,
  });
}

export function useUpdatePublicAnnouncement() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateAnnouncementPayload) =>
      adminPublicContentApi.updateAnnouncement(payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: publicContentKeys.content() });
      void qc.invalidateQueries({ queryKey: PUBLIC_CONTENT_QUERY_KEY });
    },
  });
}

export function useUpdateSupportContacts() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateSupportContactsPayload) =>
      adminPublicContentApi.updateSupportContacts(payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: publicContentKeys.content() });
      void qc.invalidateQueries({ queryKey: PUBLIC_CONTENT_QUERY_KEY });
    },
  });
}

export function useCreatePublicFaq() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateFaqPayload) =>
      adminPublicContentApi.createFaq(payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: publicContentKeys.faqsAll() });
      void qc.invalidateQueries({ queryKey: PUBLIC_FAQS_QUERY_KEY });
    },
  });
}

export function useUpdatePublicFaq() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateFaqPayload }) =>
      adminPublicContentApi.updateFaq(id, payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: publicContentKeys.faqsAll() });
      void qc.invalidateQueries({ queryKey: PUBLIC_FAQS_QUERY_KEY });
    },
  });
}

export function useDeletePublicFaq() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => adminPublicContentApi.deleteFaq(id),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: publicContentKeys.faqsAll() });
      void qc.invalidateQueries({ queryKey: PUBLIC_FAQS_QUERY_KEY });
    },
  });
}
