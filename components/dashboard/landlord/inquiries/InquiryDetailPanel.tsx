"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { ModalDialog } from "@/components/shared/ModalDialog";
import { Button } from "@/components/ui/button";
import { useLandlordInquiryDetail } from "@/hooks/query/landlord-inquiries.hooks";
import type { LandlordInquiryItem } from "@/services/landlord-inquiries.service";
import { InquiryDetailHeader } from "./InquiryDetailHeader";
import { InquiryReplyForm } from "./InquiryReplyForm";
import { InquiryReplyThread } from "./InquiryReplyThread";

interface InquiryDetailPanelProps {
  inquiry: LandlordInquiryItem;
  isUpdatingStatus: boolean;
  isReplying: boolean;
  onMarkRead: (id: string) => Promise<void>;
  onArchive: (id: string) => Promise<void>;
  onSendReply: (
    id: string,
    message: string,
    idempotencyKey: string,
  ) => Promise<void>;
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
  const [confirmArchiveOpen, setConfirmArchiveOpen] = useState(false);

  const detailQuery = useLandlordInquiryDetail(inquiry.id);
  const displayInquiry = detailQuery.data ?? inquiry;

  return (
    <>
      <div className="flex flex-col justify-between border border-line bg-white p-5 shadow-2xs sm:p-6 xl:col-span-3">
        <div className="space-y-5">
          <InquiryDetailHeader
            inquiry={displayInquiry}
            isUpdatingStatus={isUpdatingStatus}
            onMarkRead={onMarkRead}
            onRequestArchive={() => setConfirmArchiveOpen(true)}
          />
          <InquiryReplyThread
            inquiry={displayInquiry}
            isLoadingDetail={detailQuery.isLoading}
            isDetailError={detailQuery.isError}
            onRetryDetail={() => void detailQuery.refetch()}
          />
        </div>

        <InquiryReplyForm
          key={displayInquiry.id}
          isArchived={displayInquiry.status === "ARCHIVED"}
          isSubmitting={isReplying}
          onSend={(message, idempotencyKey) =>
            onSendReply(displayInquiry.id, message, idempotencyKey)
          }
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
