"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import toast from "react-hot-toast";
import SectionError from "@/components/shared/SectionError";
import SectionLoading from "@/components/shared/SectionLoading";
import {
  conversationDetailKey,
  useConversationDetailQuery,
  useConversationsQuery,
  useMarkConversationReadMutation,
  useSendConversationMessageMutation,
} from "@/hooks/query/direct-messages.hooks";
import { useAuthSession } from "@/hooks/query/useAuthSession";
import { getConversation, type ConversationDetailDto } from "@/lib/api/direct-messages.api";
import {
  buildConversationDisplayItems,
  mergeConversationMessages,
  resolveActiveConversationId,
} from "@/utils/direct-messages";
import { ConversationSidebar } from "./ConversationSidebar";
import { ConversationThread } from "./ConversationThread";

export function DirectMessagesWorkspace() {
  const t = useTranslations("common.directMessages");
  const qc = useQueryClient();
  const searchParams = useSearchParams();
  const queryConversationId = searchParams.get("conversationId");
  const queryLeaseId = searchParams.get("leaseId");
  const authQ = useAuthSession();
  const conversationsQ = useConversationsQuery();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isLoadingOlder, setIsLoadingOlder] = useState(false);

  const conversations = useMemo(() => conversationsQ.data ?? [], [conversationsQ.data]);
  const displayItems = useMemo(() => buildConversationDisplayItems(conversations), [conversations]);
  const activeId = resolveActiveConversationId(conversations, selectedId, queryConversationId, queryLeaseId);

  const detailQ = useConversationDetailQuery(activeId);
  const sendMutation = useSendConversationMessageMutation(activeId);
  const markReadMutation = useMarkConversationReadMutation();
  const markReadMutate = markReadMutation.mutate;
  const activeUnread = conversations.find((c) => c.id === activeId)?.unreadCount ?? 0;

  useEffect(() => {
    if (activeId && activeUnread > 0) markReadMutate(activeId);
  }, [activeId, activeUnread, markReadMutate]);

  if (conversationsQ.isLoading || authQ.isLoading) return <SectionLoading message={t("loading")} />;
  if (conversationsQ.isError) return <SectionError message={t("loadError")} onRetry={() => void conversationsQ.refetch()} />;

  const handleSend = async (body: string) => {
    try {
      await sendMutation.mutateAsync(body);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t("sendError"));
    }
  };

  const handleLoadOlder = async () => {
    const cursor = detailQ.data?.pagination?.nextCursor;
    if (!activeId || !cursor || isLoadingOlder) return;
    setIsLoadingOlder(true);
    try {
      const older = await getConversation(activeId, { before: cursor });
      qc.setQueryData<ConversationDetailDto>(conversationDetailKey(activeId), (prev) => {
        if (!prev) return older;
        return {
          ...prev,
          messages: mergeConversationMessages(older.messages, prev.messages),
          pagination: older.pagination,
        };
      });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t("loadError"));
    } finally {
      setIsLoadingOlder(false);
    }
  };

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden bg-white md:flex-row">
      <ConversationSidebar items={displayItems} selectedId={activeId} onSelect={setSelectedId} />
      {!activeId ? (
        <div className="flex flex-1 items-center justify-center bg-surface/30 p-6 text-sm text-body">{t("selectPrompt")}</div>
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
          hasMore={Boolean(detailQ.data.pagination?.hasMore)}
          isLoadingOlder={isLoadingOlder}
          onLoadOlder={handleLoadOlder}
          onSend={handleSend}
        />
      )}
    </div>
  );
}
