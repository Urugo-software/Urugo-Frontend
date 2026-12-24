"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { CheckCheck, Phone, Send } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { AppLocale } from "@/i18n/config";
import { formatDateTimeLocalized } from "@/i18n/formatting";
import type { ConversationMessageDto, ConversationSummaryDto } from "@/lib/api/direct-messages.api";
import { cn } from "@/lib/utils";

interface Props {
  conversation: ConversationSummaryDto;
  messages: ConversationMessageDto[];
  currentUserId: string;
  isSending: boolean;
  onSend: (body: string) => Promise<void>;
}

export function ConversationThread({
  conversation,
  messages,
  currentUserId,
  isSending,
  onSend,
}: Props) {
  const t = useTranslations("common.directMessages");
  const locale = useLocale() as AppLocale;
  const [draft, setDraft] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed || isSending) return;
    setDraft("");
    await onSend(trimmed);
  };

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col bg-white">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <UserAvatar
            src={conversation.counterparty.image ?? undefined}
            name={conversation.counterparty.name}
            className="size-10 shrink-0"
          />
          <div className="min-w-0">
            <h3 className="truncate text-sm font-bold text-ink">{conversation.counterparty.name}</h3>
            <p className="truncate text-xs text-body">{conversation.propertyTitle}</p>
          </div>
        </div>
        {conversation.counterparty.phoneNumber ? (
          <a
            href={`tel:${conversation.counterparty.phoneNumber}`}
            className="inline-flex h-9 items-center gap-1.5 border border-line bg-white px-3 text-xs font-semibold text-ink hover:bg-surface"
          >
            <Phone aria-hidden="true" className="size-3.5" />
            {t("call")}
          </a>
        ) : null}
      </header>

      <div role="log" aria-live="polite" className="min-h-0 flex-1 overflow-y-auto bg-surface/40 px-4 py-5 sm:px-6">
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-3">
          {messages.length === 0 ? (
            <p className="py-10 text-center text-sm text-body">{t("emptyThread")}</p>
          ) : (
            messages.map((msg) => {
              const mine = msg.senderId === currentUserId;
              return (
                <div key={msg.id} className={cn("flex", mine ? "justify-end" : "justify-start")}>
                  <div
                    className={cn(
                      "max-w-[82%] space-y-1 border px-3.5 py-2.5 text-sm leading-relaxed",
                      mine ? "border-brand bg-brand text-white" : "border-line bg-white text-ink",
                    )}
                  >
                    <p className="whitespace-pre-wrap break-words">{msg.body}</p>
                    <div className={cn("flex items-center justify-end gap-1 text-[11px]", mine ? "text-white/75" : "text-faint")}>
                      <span>{formatDateTimeLocalized(msg.createdAt, locale)}</span>
                      {mine && msg.readAt ? <CheckCheck aria-label={t("read")} className="size-3.5" /> : null}
                    </div>
                  </div>
                </div>
              );
            })
          )}
          <div ref={bottomRef} />
        </div>
      </div>

      <form onSubmit={(e) => void handleSubmit(e)} className="flex items-center gap-2 border-t border-line bg-white px-4 py-3 sm:px-6">
        <Input
          type="text"
          aria-label={t("placeholder")}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={t("placeholder")}
          maxLength={4000}
          className="h-10 flex-1 rounded-none border-line text-sm"
        />
        <Button type="submit" disabled={!draft.trim() || isSending} className="h-10 gap-1.5 rounded-none bg-brand px-5 text-sm font-semibold text-white hover:bg-brand/90">
          <Send aria-hidden="true" className="size-4" />
          {t("send")}
        </Button>
      </form>
    </div>
  );
}
