import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";

interface ReplyFormValues {
  message: string;
}

interface InquiryReplyFormProps {
  isArchived: boolean;
  isSubmitting: boolean;
  onSend: (message: string) => Promise<void>;
}

export function InquiryReplyForm({
  isArchived,
  isSubmitting,
  onSend,
}: InquiryReplyFormProps) {
  const t = useTranslations("landlord.inquiries");
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ReplyFormValues>({ defaultValues: { message: "" } });

  if (isArchived) {
    return (
      <div className="mt-6 border-t border-line pt-4">
        <p className="border border-line bg-surface/60 px-3 py-2.5 text-xs text-body">
          {t("replyArchivedNotice")}
        </p>
      </div>
    );
  }

  const submitReply = async ({ message }: ReplyFormValues) => {
    const trimmed = message.trim();
    if (!trimmed) return;
    try {
      await onSend(trimmed);
      reset();
    } catch {
      // Error toast is handled by the parent mutation handler.
    }
  };

  return (
    <form
      noValidate
      onSubmit={handleSubmit(submitReply)}
      className="mt-6 space-y-2 border-t border-line pt-4"
    >
      <label
        htmlFor="inquiry-reply"
        className="block text-xs font-semibold text-ink"
      >
        {t("sendReplyLabel")}
      </label>
      <textarea
        id="inquiry-reply"
        rows={3}
        disabled={isSubmitting}
        placeholder={t("replyPlaceholder")}
        aria-invalid={!!errors.message}
        className="w-full rounded-none border border-input bg-white p-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:bg-surface"
        {...register("message", {
          validate: (value) => {
            const len = value.trim().length;
            return (len >= 1 && len <= 2000) || t("replyRequired");
          },
        })}
      />
      <FieldError>{errors.message?.message}</FieldError>
      <div className="flex justify-end">
        <Button
          type="submit"
          disabled={isSubmitting}
          className="cursor-pointer rounded-none text-xs"
        >
          <Send aria-hidden="true" className="size-3.5" />
          {isSubmitting ? t("sendingReply") : t("sendReplyBtn")}
        </Button>
      </div>
    </form>
  );
}
