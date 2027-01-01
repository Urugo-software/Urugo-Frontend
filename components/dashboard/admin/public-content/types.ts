import type { PublicFaqItem } from "@/types/admin";

export interface PublicSettingsFormValues {
  enabled: boolean;
  title: string;
  message: string;
  ctaLabel: string;
  ctaHref: string;
  supportPhone: string;
  supportEmail: string;
  reason: string;
}

export interface FaqFormValues {
  audience: PublicFaqItem["audience"];
  question: string;
  answer: string;
}
