import type { PublicFaqAudience } from "@/lib/api/admin-public-content.api";

export interface AnnouncementFormValues {
  enabled: boolean;
  title: string;
  message: string;
  ctaLabel: string;
  ctaHref: string;
  targets: string[];
  reason: string;
}

export interface SupportContactsFormValues {
  supportPhone: string;
  supportEmail: string;
  reason: string;
}

export interface FaqFormValues {
  audience: PublicFaqAudience;
  displayOrder: number;
  isPublished: boolean;
  enQuestion: string;
  enAnswer: string;
  rwQuestion: string;
  rwAnswer: string;
}
