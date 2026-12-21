"use client";

import { useForm } from "react-hook-form";
import { Send } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useSendMessage } from "@/hooks/mutate/useSendMessage";

interface Inputs {
  messageText: string;
}

export function ChatInputForm() {
  const t = useTranslations("renter.messages");
  const { register, handleSubmit, reset } = useForm<Inputs>({
    defaultValues: { messageText: "" },
  });
  const sendMutation = useSendMessage();

  const onSubmit = (data: Inputs) => {
    const trimmed = data.messageText?.trim();
    if (!trimmed) return;
    sendMutation.mutate(trimmed, {
      onSuccess: () => reset(),
    });
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="flex items-center gap-2.5 border-t border-line bg-white px-4 py-3.5 sm:px-6 sm:py-4"
    >
      <Input
        type="text"
        aria-label={t("inputAria")}
        placeholder={t("inputPlaceholder")}
        className="h-11 flex-1 rounded-none border-line bg-surface/60 px-3.5 text-sm text-ink placeholder:text-faint focus:bg-white focus-visible:ring-2 focus-visible:ring-brand-blue"
        {...register("messageText", { required: true })}
      />
      <Button
        type="submit"
        size="icon"
        aria-label={t("sendAria")}
        disabled={sendMutation.isPending}
        className="size-11 shrink-0 cursor-pointer rounded-none"
      >
        <Send aria-hidden="true" className="size-4" />
      </Button>
    </form>
  );
}
