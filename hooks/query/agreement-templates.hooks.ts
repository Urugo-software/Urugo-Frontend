import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createAgreementTemplate,
  deleteAgreementTemplate,
  getAgreementTemplate,
  listAgreementTemplates,
  updateAgreementTemplate,
  type CreateAgreementTemplatePayload,
  type UpdateAgreementTemplatePayload,
} from "@/api/agreement-templates.api";
import type { AgreementLanguage } from "@/types/agreement.types";

export const agreementTemplateKeys = {
  all: ["landlord-agreement-templates"] as const,
  list: (language?: AgreementLanguage) =>
    ["landlord-agreement-templates", "list", language ?? "all"] as const,
  detail: (id: string) => ["landlord-agreement-templates", "detail", id] as const,
};

export function useAgreementTemplates(language?: AgreementLanguage, enabled = true) {
  return useQuery({
    queryKey: agreementTemplateKeys.list(language),
    queryFn: () => listAgreementTemplates(language),
    enabled,
    staleTime: 30_000,
  });
}

export function useAgreementTemplate(id: string, enabled = true) {
  return useQuery({
    queryKey: agreementTemplateKeys.detail(id),
    queryFn: () => getAgreementTemplate(id),
    enabled: Boolean(id) && enabled,
    staleTime: 30_000,
  });
}

export function useCreateAgreementTemplate() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateAgreementTemplatePayload) => createAgreementTemplate(payload),
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: agreementTemplateKeys.all });
    },
  });
}

export function useUpdateAgreementTemplate() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateAgreementTemplatePayload }) =>
      updateAgreementTemplate(id, payload),
    onSuccess: async (_, vars) => {
      await Promise.all([
        client.invalidateQueries({ queryKey: agreementTemplateKeys.all }),
        client.invalidateQueries({ queryKey: agreementTemplateKeys.detail(vars.id) }),
      ]);
    },
  });
}

export function useDeleteAgreementTemplate() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteAgreementTemplate(id),
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: agreementTemplateKeys.all });
    },
  });
}
