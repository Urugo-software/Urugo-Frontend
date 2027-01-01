import api from "@/lib/axios";

export type PublicFaqAudience = "ALL" | "HOME_SEEKER" | "LANDLORD" | "RENTER";
export type FaqLocale = "en" | "rw";
export type FaqTranslationStatus = "complete" | "partial" | "incomplete";

export interface FaqTranslationContent {
  question: string;
  answer: string;
}

export interface ApiPublicAnnouncement {
  enabled: boolean;
  title: string;
  message: string;
  ctaLabel: string;
  ctaHref: string;
  targets: string[];
}

export interface ApiPublicSupportContacts {
  supportPhone: string;
  supportEmail: string;
}

export interface ApiPublicContentSnapshot {
  announcement: ApiPublicAnnouncement;
  supportContacts: ApiPublicSupportContacts;
}

export interface ApiPublicFaq {
  id: string;
  audience: PublicFaqAudience;
  displayOrder: number;
  isPublished: boolean;
  /** Legacy compatibility fields returned by backend during rollout. */
  question: string;
  answer: string;
  updatedAt: string;
  translations: {
    en: FaqTranslationContent | null;
    rw: FaqTranslationContent | null;
  };
  translationStatus: FaqTranslationStatus;
}

export interface UpdateAnnouncementPayload extends ApiPublicAnnouncement {
  reason: string;
}

export interface UpdateSupportContactsPayload extends ApiPublicSupportContacts {
  reason: string;
}

export interface CreateFaqPayload {
  audience: PublicFaqAudience;
  displayOrder?: number;
  isPublished: boolean;
  translations: {
    en: FaqTranslationContent | null;
    rw: FaqTranslationContent | null;
  };
}

export interface UpdateFaqPayload {
  audience?: PublicFaqAudience;
  displayOrder?: number;
  isPublished?: boolean;
  translations?: {
    en?: FaqTranslationContent | null;
    rw?: FaqTranslationContent | null;
  };
}

export const adminPublicContentApi = {
  async getContent(): Promise<ApiPublicContentSnapshot> {
    const res = await api.get<{ data: ApiPublicContentSnapshot }>(
      "/api/admin/public-content",
    );
    return res.data.data;
  },

  async updateAnnouncement(
    payload: UpdateAnnouncementPayload,
  ): Promise<ApiPublicAnnouncement> {
    const res = await api.patch<{ data: ApiPublicAnnouncement }>(
      "/api/admin/public-content/announcement",
      payload,
    );
    return res.data.data;
  },

  async updateSupportContacts(
    payload: UpdateSupportContactsPayload,
  ): Promise<ApiPublicSupportContacts> {
    const res = await api.patch<{ data: ApiPublicSupportContacts }>(
      "/api/admin/public-content/support-contacts",
      payload,
    );
    return res.data.data;
  },

  async listFaqs(audience?: PublicFaqAudience): Promise<ApiPublicFaq[]> {
    const res = await api.get<{ data: ApiPublicFaq[] }>(
      "/api/admin/public-content/faqs",
      { params: audience ? { audience } : undefined },
    );
    return res.data.data;
  },

  async createFaq(payload: CreateFaqPayload): Promise<ApiPublicFaq> {
    const res = await api.post<{ data: ApiPublicFaq }>(
      "/api/admin/public-content/faqs",
      payload,
    );
    return res.data.data;
  },

  async updateFaq(id: string, payload: UpdateFaqPayload): Promise<ApiPublicFaq> {
    const res = await api.patch<{ data: ApiPublicFaq }>(
      `/api/admin/public-content/faqs/${encodeURIComponent(id)}`,
      payload,
    );
    return res.data.data;
  },

  async deleteFaq(id: string): Promise<void> {
    await api.delete(`/api/admin/public-content/faqs/${encodeURIComponent(id)}`);
  },
};
