"use client";

import { useLocale, useTranslations } from "next-intl";
import type { InquiryReplyDeliveryStatus } from "@/api/landlord-inquiries.api";
import SectionError from "@/components/shared/SectionError";
import SectionLoading from "@/components/shared/SectionLoading";
import type { AppLocale } from "@/i18n/config";
import { formatDateTimeLocalized } from "@/i18n/formatting";
import type { LandlordInquiryItem } from "@/services/landlord-inquiries.service";

const DELIVERY_TONE: Record<InquiryReplyDeliveryStatus, string> = {
  PENDING: "text-amber-700",
  PROCESSING: "text-brand-blue",
  RETRY: "text-amber-700",
  SENT: "text-success",
  FAILED: "text-rose-700",
};

interface InquiryReplyThreadProps {
  inquiry: LandlordInquiryItem;
  isLoadingDetail: boolean;
  isDetailError: boolean;
  onRetryDetail: () => void;
}

export function InquiryReplyThread({
  inquiry,
  isLoadingDetail,
  isDetailError,
  onRetryDetail,
}: InquiryReplyThreadProps) {
  const t = useTranslations("landlord.inquiries");
  const locale = useLocale() as AppLocale;
  const replies = inquiry.replies;

  return (
    <div className="space-y-3">
      <div className="border border-line bg-surface/50 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-faint">
          <strong className="text-ink">{inquiry.visitorName}</strong>
          <span>{formatDateTimeLocalized(inquiry.createdAt, locale)}</span>
        </div>
        <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-ink">
          {inquiry.message}
        </p>
      </div>

      {isLoadingDetail && <SectionLoading message={t("loadingDetail")} />}

      {isDetailError && (
        <SectionError message={t("detailError")} onRetry={onRetryDetail} />
      )}

      {!isLoadingDetail && !isDetailError && Array.isArray(replies) && (
        replies.length > 0 ? (
          replies.map((reply) => (
            <div
              key={reply.id}
              className="border border-blue-200 bg-brand-tint/40 p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-faint">
                <strong className="text-brand-blue">{t("youLandlord")}</strong>
                <span>{formatDateTimeLocalized(reply.createdAt, locale)}</span>
              </div>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-ink">
                {reply.body}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                <span className={`font-semibold ${DELIVERY_TONE[reply.deliveryStatus]}`}>
                  {t(`deliveryStatuses.${reply.deliveryStatus}`)}
                </span>
                {reply.deliveryStatus === "SENT" && reply.sentAt && (
                  <span className="text-faint">
                    &middot;{" "}
                    {t("deliveredAt", {
                      date: formatDateTimeLocalized(reply.sentAt, locale),
                    })}
                  </span>
                )}
              </div>
            </div>
          ))
        ) : (
          <p className="text-xs text-faint">{t("noRepliesYet")}</p>
        )
      )}
    </div>
  );
}
