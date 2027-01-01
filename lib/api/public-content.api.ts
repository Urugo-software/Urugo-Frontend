import api from "@/lib/axios";

export type PublicFaqAudience = "ALL" | "HOME_SEEKER" | "LANDLORD" | "RENTER";
export type PublicFaqLocale = "en" | "rw";

export interface PublicSiteAnnouncement {
  enabled: boolean;
  title: string;
  message: string;
  ctaLabel: string;
  ctaHref: string;
  targets: string[];
}

export interface PublicSiteSupportContacts {
  supportPhone: string;
  supportEmail: string;
}

export interface PublicSiteContent {
  announcement: PublicSiteAnnouncement | null;
  supportContacts: PublicSiteSupportContacts;
}

export interface PublicSiteFaq {
  id: string;
  audience: PublicFaqAudience;
  locale: PublicFaqLocale;
  question: string;
  answer: string;
  displayOrder: number;
  updatedAt: string;
}

const SAFE_PHONE_RE = /^\+?[0-9\s\-()]{7,24}$/;
const SAFE_EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function formatSupportPhoneHref(
  raw: string | null | undefined,
): string | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!SAFE_PHONE_RE.test(trimmed)) return null;
  const dialable = trimmed.replace(/[\s\-()]/g, "");
  return dialable ? `tel:${dialable}` : null;
}

export function formatSupportEmailHref(
  raw: string | null | undefined,
): string | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 200 || !SAFE_EMAIL_RE.test(trimmed)) {
    return null;
  }
  return `mailto:${trimmed}`;
}

export const publicContentApi = {
  async getContent(): Promise<PublicSiteContent> {
    const res = await api.get<{ data: PublicSiteContent }>("/api/public/content");
    return res.data.data;
  },

  async getFaqs(
    audience?: PublicFaqAudience,
    locale: PublicFaqLocale = "en",
  ): Promise<PublicSiteFaq[]> {
    const params: Record<string, string> = { locale };
    if (audience) params.audience = audience;
    const res = await api.get<{ data: PublicSiteFaq[] }>("/api/public/faqs", {
      params,
    });
    return res.data.data;
  },
};
