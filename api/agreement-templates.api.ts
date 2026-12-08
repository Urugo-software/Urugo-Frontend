import api, { AxiosErrorHandler } from "@/lib/axios";
import type { AgreementArticle, AgreementLanguage, SavedAgreementTemplate } from "@/types/agreement.types";

export interface AgreementTemplateDto {
  id: string;
  landlordId: string;
  name: string;
  description: string | null;
  language: AgreementLanguage;
  articles: AgreementArticle[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateAgreementTemplatePayload {
  name: string;
  description?: string;
  language: AgreementLanguage;
  articles: AgreementArticle[];
}

export interface UpdateAgreementTemplatePayload {
  name?: string;
  description?: string;
  language?: AgreementLanguage;
  articles?: AgreementArticle[];
}

interface DataEnvelope<T> {
  success: boolean;
  message?: string;
  data: T;
}

export function mapTemplateDtoToSavedTemplate(dto: AgreementTemplateDto): SavedAgreementTemplate {
  return {
    id: dto.id,
    name: dto.name,
    description: dto.description ?? "",
    language: dto.language,
    lastModified: dto.updatedAt,
    articles: dto.articles,
  };
}

export async function listAgreementTemplates(
  language?: AgreementLanguage,
): Promise<AgreementTemplateDto[]> {
  try {
    const res = await api.get<DataEnvelope<{ templates: AgreementTemplateDto[] }>>(
      "/api/landlord/agreement-templates",
      { params: language ? { language } : undefined },
    );
    return res.data.data.templates;
  } catch (error) {
    throw AxiosErrorHandler(error);
  }
}

export async function getAgreementTemplate(id: string): Promise<AgreementTemplateDto> {
  try {
    const res = await api.get<DataEnvelope<AgreementTemplateDto>>(
      `/api/landlord/agreement-templates/${encodeURIComponent(id)}`,
    );
    return res.data.data;
  } catch (error) {
    throw AxiosErrorHandler(error);
  }
}

export async function createAgreementTemplate(
  payload: CreateAgreementTemplatePayload,
): Promise<AgreementTemplateDto> {
  try {
    const res = await api.post<DataEnvelope<AgreementTemplateDto>>(
      "/api/landlord/agreement-templates",
      payload,
    );
    return res.data.data;
  } catch (error) {
    throw AxiosErrorHandler(error);
  }
}

export async function updateAgreementTemplate(
  id: string,
  payload: UpdateAgreementTemplatePayload,
): Promise<AgreementTemplateDto> {
  try {
    const res = await api.patch<DataEnvelope<AgreementTemplateDto>>(
      `/api/landlord/agreement-templates/${encodeURIComponent(id)}`,
      payload,
    );
    return res.data.data;
  } catch (error) {
    throw AxiosErrorHandler(error);
  }
}

export async function deleteAgreementTemplate(id: string): Promise<void> {
  try {
    await api.delete(`/api/landlord/agreement-templates/${encodeURIComponent(id)}`);
  } catch (error) {
    throw AxiosErrorHandler(error);
  }
}
