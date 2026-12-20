"use client";

import { useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import { useLandlordMessages } from "@/hooks/query/messages.hooks";
import SectionLoading from "@/components/shared/SectionLoading";
import SectionError from "@/components/shared/SectionError";
import { useRenterWorkspace } from "@/store/renter-workspace.store";
import { ChatContactHeader } from "./ChatContactHeader";
import { ChatMessageItem } from "./ChatMessageItem";
import { ChatInputForm } from "./ChatInputForm";
import { LandlordProfileSidebar } from "./LandlordProfileSidebar";

export function RenterMessagesView() {
  const t = useTranslations("renter.messages");
  const { data, isLoading, isError, refetch } = useLandlordMessages();
  const liveMessages = useRenterWorkspace((s) => s.messages);
  const bottomRef = useRef<HTMLDivElement>(null);

  const messages = liveMessages.length > 0 ? liveMessages : (data?.messages ?? []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  if (isLoading) return <SectionLoading message={t("loading")} />;
  if (isError || !data) {
    return (
      <SectionError
        message={t("loadError")}
        onRetry={() => refetch()}
      />
    );
  }

  return (
    <div className="flex h-full min-h-0 flex-1 overflow-hidden bg-white">
      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <ChatContactHeader contact={data.contact} />

        <div className="min-h-0 flex-1 overflow-y-auto bg-surface/40 px-4 py-5 sm:px-6 sm:py-6">
          <div className="mx-auto flex w-full max-w-3xl flex-col gap-4">
            {messages.map((msg) => (
              <ChatMessageItem key={msg.id} msg={msg} />
            ))}
            <div ref={bottomRef} />
          </div>
        </div>

        <ChatInputForm />
      </div>

      <LandlordProfileSidebar contact={data.contact} />
    </div>
  );
}
