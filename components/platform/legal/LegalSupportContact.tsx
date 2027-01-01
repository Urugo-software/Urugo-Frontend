"use client";

import { useTranslations } from "next-intl";
import { usePublicContent } from "@/hooks/query/usePublicContent";
import {
  formatSupportEmailHref,
  formatSupportPhoneHref,
} from "@/lib/api/public-content.api";

export function LegalSupportContact() {
  const t = useTranslations("public.legal");
  const { data } = usePublicContent();
  const supportEmail = data?.supportContacts.supportEmail?.trim() ?? "";
  const supportPhone = data?.supportContacts.supportPhone?.trim() ?? "";
  const emailHref = formatSupportEmailHref(supportEmail);
  const phoneHref = formatSupportPhoneHref(supportPhone);

  if (!emailHref && !phoneHref) return null;

  return (
    <div className="mt-10 border-t border-line pt-6 text-sm text-body">
      {t("questionsPrompt")}{" "}
      {emailHref ? (
        <a
          href={emailHref}
          className="font-semibold text-brand hover:underline"
        >
          {supportEmail}
        </a>
      ) : null}
      {emailHref && phoneHref ? <span> · </span> : null}
      {phoneHref ? (
        <a
          href={phoneHref}
          className="font-semibold text-brand hover:underline"
        >
          {supportPhone}
        </a>
      ) : null}
      .
    </div>
  );
}
