import { useLocale, useTranslations } from "next-intl";
import { Archive, Mail, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StatusBadge, type StatusTone } from "@/components/shared/StatusBadge";
import { localizeRelativeTime } from "@/i18n/display-format";
import type { AppLocale } from "@/i18n/config";
import type { InquiryStatus, LandlordInquiry } from "@/types/landlord";
import { InquiryReplyForm } from "./InquiryReplyForm";

const SEED_INQUIRY_IDS = new Set(["inq-101", "inq-102", "inq-103"]);
const SEED_REPLY_IDS = new Set(["rep-1"]);
const TONE: Record<InquiryStatus, StatusTone> = {
  New: "info",
  Replied: "success",
  Archived: "neutral",
};

interface InquiryDetailPanelProps {
  inquiry: LandlordInquiry;
  onToggleArchive: () => void;
  onSendReply: (message: string) => void;
}

export function InquiryDetailPanel({
  inquiry,
  onToggleArchive,
  onSendReply,
}: InquiryDetailPanelProps) {
  const t = useTranslations("landlord.inquiries");
  const tSeed = useTranslations("landlord.seed.inquiries");
  const locale = useLocale() as AppLocale;
  const createdAt = localizeRelativeTime(inquiry.createdAt, locale);
  const message = SEED_INQUIRY_IDS.has(inquiry.id)
    ? tSeed(`${inquiry.id}.message`)
    : inquiry.message;

  return (
    <div className="flex flex-col justify-between border border-line bg-white p-5 shadow-2xs sm:p-6 xl:col-span-3">
      <div className="space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-4">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-bold text-ink">
                {inquiry.senderName}
              </h3>
              <span aria-hidden="true" className="text-line">
                &middot;
              </span>
              <StatusBadge label={inquiry.status} tone={TONE[inquiry.status]} />
            </div>
            <p className="mt-1 text-xs font-medium text-brand-blue">
              {inquiry.propertyName}
            </p>
            <div className="mt-2 flex flex-wrap gap-3 text-xs text-body">
              <span className="inline-flex items-center gap-1">
                <Phone aria-hidden="true" className="size-3.5 text-faint" />
                {inquiry.senderPhone}
              </span>
              <span className="inline-flex items-center gap-1">
                <Mail aria-hidden="true" className="size-3.5 text-faint" />
                {inquiry.senderEmail}
              </span>
            </div>
          </div>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={onToggleArchive}
            className="cursor-pointer rounded-none text-xs"
          >
            <Archive aria-hidden="true" className="size-3.5" />
            {inquiry.status === "Archived" ? t("reopen") : t("archive")}
          </Button>
        </div>

        <div className="space-y-3">
          <div className="border border-line bg-surface/50 p-4">
            <div className="flex items-center justify-between text-xs text-faint">
              <strong className="text-ink">{inquiry.senderName}</strong>
              <span>{createdAt}</span>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-ink">{message}</p>
          </div>

          {inquiry.replies.map((reply) => (
            <div
              key={reply.id}
              className="border border-blue-200 bg-brand-tint/40 p-4"
            >
              <div className="flex items-center justify-between text-xs text-faint">
                <strong className="text-brand-blue">{t("youLandlord")}</strong>
                <span>{localizeRelativeTime(reply.timestamp, locale)}</span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-ink">
                {SEED_REPLY_IDS.has(reply.id)
                  ? tSeed(`replies.${reply.id}`)
                  : reply.text}
              </p>
            </div>
          ))}
        </div>
      </div>

      <InquiryReplyForm onSend={onSendReply} />
    </div>
  );
}
