import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";

interface ReplyFormValues {
  message: string;
}

interface InquiryReplyFormProps {
  onSend: (message: string) => void;
}

export function InquiryReplyForm({ onSend }: InquiryReplyFormProps) {
  const t = useTranslations("landlord.inquiries");
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ReplyFormValues>({ defaultValues: { message: "" } });

  const submitReply = ({ message }: ReplyFormValues) => {
    onSend(message.trim());
    reset();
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
        placeholder={t("replyPlaceholder")}
        aria-invalid={!!errors.message}
        className="w-full rounded-none border border-input bg-white p-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50"
        {...register("message", {
          validate: (value) =>
            value.trim().length >= 3 || t("replyRequired"),
        })}
      />
      <FieldError>{errors.message?.message}</FieldError>
      <div className="flex justify-end">
        <Button type="submit" className="cursor-pointer rounded-none text-xs">
          <Send aria-hidden="true" className="size-3.5" />
          {t("sendReplyBtn")}
        </Button>
      </div>
    </form>
  );
}
