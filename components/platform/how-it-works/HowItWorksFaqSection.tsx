"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import HeaderSection from "@/components/platform/home/AI-assistant/HeaderSection";
import { usePublicFaqs } from "@/hooks/query/usePublicContent";
import type {
  PublicFaqAudience,
  PublicFaqLocale,
} from "@/lib/api/public-content.api";
import type { RoleType } from "@/types";

export const MAX_VISIBLE_FAQS = 5;

export function roleToFaqAudience(role: RoleType): PublicFaqAudience {
  if (role === "landlord") return "LANDLORD";
  if (role === "renter") return "RENTER";
  return "HOME_SEEKER";
}

interface HowItWorksFaqSectionProps {
  role: RoleType;
}

export function HowItWorksFaqSection({ role }: HowItWorksFaqSectionProps) {
  const t = useTranslations("public.howItWorks.faq");
  const rawLocale = useLocale();
  const locale: PublicFaqLocale = rawLocale === "rw" ? "rw" : "en";
  const audience = roleToFaqAudience(role);
  const { data, isLoading, isError } = usePublicFaqs(audience, locale);
  const [openId, setOpenId] = useState<string | null>(null);

  if (isLoading || isError || !data || data.length === 0) {
    return null;
  }

  const faqs = data.slice(0, MAX_VISIBLE_FAQS);

  return (
    <section
      aria-labelledby="how-it-works-faq-heading"
      className="mx-auto mt-16 max-w-3xl"
    >
      <div className="text-center">
        <HeaderSection
          subTitle={t("subTitle")}
          Title={t("title")}
          classNameTitle="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl"
        >
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-body sm:text-base">
            {t("description")}
          </p>
        </HeaderSection>
      </div>

      <div className="mt-8 divide-y divide-line border-y border-line">
        {faqs.map((faq) => {
          const isOpen = openId === faq.id;
          const panelId = `faq-panel-${faq.id}`;
          const triggerId = `faq-trigger-${faq.id}`;
          return (
            <div key={faq.id}>
              <h3 className="m-0">
                <button
                  id={triggerId}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpenId(isOpen ? null : faq.id)}
                  className="flex w-full cursor-pointer items-center justify-between gap-4 py-4 text-left text-sm font-semibold text-ink transition-colors hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30 sm:text-[15px]"
                >
                  <span>{faq.question}</span>
                  <ChevronDown
                    aria-hidden="true"
                    className={`size-4 shrink-0 text-body transition-transform duration-200 ${
                      isOpen ? "rotate-180 text-brand" : ""
                    }`}
                  />
                </button>
              </h3>
              {isOpen ? (
                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={triggerId}
                  className="pb-4 text-sm leading-relaxed text-body"
                >
                  {faq.answer}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </section>
  );
}
