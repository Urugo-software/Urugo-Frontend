import { useState } from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import {
  Archive,
  CheckCheck,
  ExternalLink,
  Mail,
  MapPin,
  Phone,
} from "lucide-react";
import type { LandlordInquiryBackendStatus } from "@/api/landlord-inquiries.api";
import { ModalDialog } from "@/components/shared/ModalDialog";
import SectionError from "@/components/shared/SectionError";
import SectionLoading from "@/components/shared/SectionLoading";
import { StatusBadge, type StatusTone } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { useLandlordInquiryDetail } from "@/hooks/query/landlord-inquiries.hooks";
import type { AppLocale } from "@/i18n/config";
import {
  formatInquiryTimestampKigali,
  type LandlordInquiryItem,
} from "@/services/landlord-inquiries.service";
import { InquiryReplyForm } from "./InquiryReplyForm";

const TONE: Record<LandlordInquiryBackendStatus, StatusTone> = {
  NEW: "info",
  READ: "neutral",
  REPLIED: "success",
  ARCHIVED: "neutral",
};

interface InquiryDetailPanelProps {
  inquiry: LandlordInquiryItem;
  isUpdatingStatus: boolean;
  isReplying: boolean;
  onMarkRead: (id: string) => Promise<void>;
  onArchive: (id: string) => Promise<void>;
  onSendReply: (id: string, message: string) => Promise<void>;
}

export function InquiryDetailPanel({
  inquiry,
  isUpdatingStatus,
  isReplying,
  onMarkRead,
  onArchive,
  onSendReply,
}: InquiryDetailPanelProps) {
  const t = useTranslations("landlord.inquiries");
  const locale = useLocale() as AppLocale;
  const [confirmArchiveOpen, setConfirmArchiveOpen] = useState(false);

  const detailQuery = useLandlordInquiryDetail(inquiry.id);
  const displayInquiry = detailQuery.data ?? inquiry;
  const createdAt = formatInquiryTimestampKigali(
    displayInquiry.createdAt,
    locale,
  );
  const replies = displayInquiry.replies;

  return (
    <>
      <div className="flex flex-col justify-between border border-line bg-white p-5 shadow-2xs sm:p-6 xl:col-span-3">
        <div className="space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-4">
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-bold text-ink">
                  {displayInquiry.visitorName}
                </h2>
                <span aria-hidden="true" className="text-line">
                  &middot;
                </span>
                <StatusBadge
                  label={displayInquiry.status}
                  tone={TONE[displayInquiry.status]}
                />
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-medium text-brand-blue">
                  {displayInquiry.propertyTitle}
                </span>
                {displayInquiry.propertyType && (
                  <span className="border border-line bg-surface px-1.5 py-0.5 text-[10px] font-semibold uppercase text-body">
                    {displayInquiry.propertyType}
                  </span>
                )}
                <Link
                  href={`/landlord/properties/${encodeURIComponent(displayInquiry.propertyId)}/edit`}
                  className="inline-flex items-center gap-1 font-semibold text-brand hover:underline"
                >
                  <ExternalLink aria-hidden="true" className="size-3" />
                  {t("openProperty")}
                </Link>
              </div>

              {displayInquiry.propertyLocation && (
                <p className="flex items-center gap-1 text-xs text-faint">
                  <MapPin aria-hidden="true" className="size-3.5 shrink-0" />
                  <span>{displayInquiry.propertyLocation}</span>
                </p>
              )}

              {(displayInquiry.visitorPhone || displayInquiry.visitorEmail) && (
                <div className="flex flex-wrap gap-3 pt-1 text-xs text-body">
                  {displayInquiry.visitorPhone && (
                    <a
                      href={`tel:${displayInquiry.visitorPhone.replace(/[^\d+]/g, "")}`}
                      className="inline-flex items-center gap-1 hover:text-brand-blue hover:underline"
                    >
                      <Phone
                        aria-hidden="true"
                        className="size-3.5 text-faint"
                      />
                      {displayInquiry.visitorPhone}
                    </a>
                  )}
                  {displayInquiry.visitorEmail && (
                    <a
                      href={`mailto:${displayInquiry.visitorEmail}`}
                      className="inline-flex items-center gap-1 hover:text-brand-blue hover:underline"
                    >
                      <Mail
                        aria-hidden="true"
                        className="size-3.5 text-faint"
                      />
                      {displayInquiry.visitorEmail}
                    </a>
                  )}
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {displayInquiry.status === "NEW" && (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={isUpdatingStatus}
                  onClick={() => void onMarkRead(displayInquiry.id)}
                  className="cursor-pointer rounded-none text-xs"
                >
                  <CheckCheck aria-hidden="true" className="size-3.5" />
                  {t("markAsRead")}
                </Button>
              )}
              {displayInquiry.status !== "ARCHIVED" && (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={isUpdatingStatus}
                  onClick={() => setConfirmArchiveOpen(true)}
                  className="cursor-pointer rounded-none text-xs"
                >
                  <Archive aria-hidden="true" className="size-3.5" />
                  {t("archive")}
                </Button>
              )}
            </div>
          </div>

          <div className="space-y-3">
            <div className="border border-line bg-surface/50 p-4">
              <div className="flex items-center justify-between gap-2 text-xs text-faint">
                <strong className="text-ink">
                  {displayInquiry.visitorName}
                </strong>
                <span>{createdAt}</span>
              </div>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-ink">
                {displayInquiry.message}
              </p>
            </div>

            {detailQuery.isLoading && (
              <SectionLoading message={t("loadingDetail")} />
            )}

            {detailQuery.isError && (
              <SectionError
                message={t("detailError")}
                onRetry={() => void detailQuery.refetch()}
              />
            )}

            {!detailQuery.isLoading &&
              !detailQuery.isError &&
              Array.isArray(replies) &&
              (replies.length > 0 ? (
                replies.map((reply) => (
                  <div
                    key={reply.id}
                    className="border border-blue-200 bg-brand-tint/40 p-4"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs text-faint">
                      <strong className="text-brand-blue">
                        {reply.isLandlord
                          ? t("youLandlord")
                          : (reply.senderLabel ?? displayInquiry.visitorName)}
                      </strong>
                      <span>
                        {formatInquiryTimestampKigali(reply.createdAt, locale)}
                      </span>
                    </div>
                    <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-ink">
                      {reply.message}
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-xs text-faint">{t("noRepliesYet")}</p>
              ))}
          </div>
        </div>

        <InquiryReplyForm
          key={displayInquiry.id}
          isArchived={displayInquiry.status === "ARCHIVED"}
          isSubmitting={isReplying}
          onSend={(message) => onSendReply(displayInquiry.id, message)}
        />
      </div>

      <ModalDialog
        open={confirmArchiveOpen}
        onClose={() => {
          if (!isUpdatingStatus) setConfirmArchiveOpen(false);
        }}
        variant="alert"
        title={t("archiveConfirmTitle")}
        description={t("archiveConfirmDesc")}
        footer={
          <>
            <Button
              type="button"
              variant="outline"
              disabled={isUpdatingStatus}
              onClick={() => setConfirmArchiveOpen(false)}
              className="cursor-pointer rounded-none"
            >
              {t("cancel")}
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={isUpdatingStatus}
              onClick={async () => {
                try {
                  await onArchive(displayInquiry.id);
                  setConfirmArchiveOpen(false);
                } catch {
                  // Error toast is handled by the parent mutation handler.
                }
              }}
              className="cursor-pointer rounded-none"
            >
              {t("confirmArchive")}
            </Button>
          </>
        }
      >
        <p className="text-sm text-body">
          {displayInquiry.visitorName} &middot; {displayInquiry.propertyTitle}
        </p>
      </ModalDialog>
    </>
  );
}
