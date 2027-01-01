import api from "@/lib/axios";

export interface PublicSiteAnnouncement {
  enabled: boolean;
  title: string;
  message: string;
  ctaLabel: string;
  ctaHref: string;
  targets: string[];
}

export interface PublicSiteContent {
  announcement: PublicSiteAnnouncement | null;
  supportContacts: {
    supportPhone: string;
    supportEmail: string;
  };
}

export const publicContentApi = {
  async getContent(): Promise<PublicSiteContent> {
    const res = await api.get<{ data: PublicSiteContent }>("/api/public/content");
    return res.data.data;
  },
};
