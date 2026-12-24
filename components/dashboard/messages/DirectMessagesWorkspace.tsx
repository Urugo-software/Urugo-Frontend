"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import toast from "react-hot-toast";
import SectionError from "@/components/shared/SectionError";
import SectionLoading from "@/components/shared/SectionLoading";
import {
  useConversationDetailQuery,
  useConversationsQuery,
  useMarkConversationReadMutation,
  useMessagesRealtimeStream,
  useSendConversationMessageMutation,
} from "@/hooks/query/direct-messages.hooks";
import { useAuthSession } from "@/hooks/query/useAuthSession";
import { ConversationSidebar } from "./ConversationSidebar";
import { ConversationThread } from "./ConversationThread";

export function DirectMessagesWorkspace() {
  const t = useTranslations("directMessages");
  const searchParams = useSearchParams();
  const initialParamId = searchParams.get("conversationId");
  const authQ = useAuthSession();
  const conversationsQ = useConversationsQuery();
  const [selectedId, setSelectedId] = useState<string | null>(initialParamId);

  useMessagesRealtimeStream(Boolean(authQ.data?.id));

  const conversations = conversationsQ.data ?? [];
  const activeId =
    selectedId && conversations.some((c) => c.id === selectedId)
      ? selectedId
      : conversations[0]?.id ?? null;

  const detailQ = useConversationDetailQuery(activeId);
  const sendMutation = useSendConversationMessageMutation(activeId);
  const markReadMutation = useMarkConversationReadMutation();
  const markReadMutate = markReadMutation.mutate;

  const activeUnread = conversations.find((c) => c.id === activeId)?.unreadCount ?? 0;

  useEffect(() => {
    if (activeId && activeUnread > 0) {
      markReadMutate(activeId);
    }
  }, [activeId, activeUnread, markReadMutate]);

  if (conversationsQ.isLoading || authQ.isLoading) {
    return <SectionLoading message={t("loading")} />;
  }
  if (conversationsQ.isError) {
    return <SectionError message={t("loadError")} onRetry={() => void conversationsQ.refetch()} />;
  }

  const handleSend = async (body: string) => {
    try {
      await sendMutation.mutateAsync(body);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t("sendError"));
    }
  };

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden bg-white md:flex-row">
      <ConversationSidebar
        conversations={conversations}
        selectedId={activeId}
        onSelect={setSelectedId}
      />
      {!activeId ? (
        <div className="flex flex-1 items-center justify-center bg-surface/30 p-6 text-sm text-body">
          {t("selectPrompt")}
        </div>
      ) : detailQ.isLoading ? (
        <div className="flex-1"><SectionLoading message={t("loading")} /></div>
      ) : detailQ.isError || !detailQ.data ? (
        <div className="flex-1"><SectionError message={t("loadError")} onRetry={() => void detailQ.refetch()} /></div>
      ) : (
        <ConversationThread
          conversation={detailQ.data.conversation}
          messages={detailQ.data.messages}
          currentUserId={authQ.data?.id ?? ""}
          isSending={sendMutation.isPending}
          onSend={handleSend}
        />
      )}
    </div>
  );
}
