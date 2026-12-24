"use client";

import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  buildMessagesStreamUrl,
  getConversation,
  listConversations,
  markConversationRead,
  sendConversationMessage,
  type ConversationDetailDto,
  type ConversationMessageDto,
} from "@/lib/api/direct-messages.api";

export const CONVERSATIONS_KEY = ["direct-messages", "conversations"] as const;
export const conversationDetailKey = (id: string) =>
  ["direct-messages", "conversation", id] as const;

export function useConversationsQuery(enabled = true) {
  return useQuery({
    queryKey: CONVERSATIONS_KEY,
    queryFn: listConversations,
    staleTime: 10_000,
    enabled,
  });
}

export function useConversationDetailQuery(conversationId: string | null) {
  return useQuery({
    queryKey: conversationId ? conversationDetailKey(conversationId) : ["direct-messages", "none"],
    queryFn: () => getConversation(conversationId!),
    enabled: Boolean(conversationId),
  });
}

export function useSendConversationMessageMutation(conversationId: string | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: string) => sendConversationMessage(conversationId!, body),
    onSuccess: (created) => {
      if (!conversationId) return;
      qc.setQueryData<ConversationDetailDto>(conversationDetailKey(conversationId), (prev) => {
        if (!prev) return prev;
        if (prev.messages.some((m) => m.id === created.id)) return prev;
        return { ...prev, messages: [...prev.messages, created] };
      });
      void qc.invalidateQueries({ queryKey: CONVERSATIONS_KEY });
    },
  });
}

export function useMarkConversationReadMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (conversationId: string) => markConversationRead(conversationId),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: CONVERSATIONS_KEY });
    },
  });
}

export function useMessagesRealtimeStream(enabled = true) {
  const qc = useQueryClient();

  useEffect(() => {
    if (!enabled || typeof EventSource === "undefined") return;

    const url = buildMessagesStreamUrl();
    const source = new EventSource(url, { withCredentials: true });
    let hasConnectedOnce = false;

    const onConnected = () => {
      if (hasConnectedOnce) {
        // Authoritative sync after SSE reconnect so no missed events are assumed delivered.
        void qc.invalidateQueries({ queryKey: CONVERSATIONS_KEY });
        void qc.invalidateQueries({ queryKey: ["direct-messages", "conversation"] });
      }
      hasConnectedOnce = true;
    };

    const onCreated = (event: MessageEvent<string>) => {
      try {
        const payload = JSON.parse(event.data) as {
          conversationId?: string;
          message?: ConversationMessageDto;
        };
        if (payload.conversationId && payload.message) {
          const msg = payload.message;
          qc.setQueryData<ConversationDetailDto>(
            conversationDetailKey(payload.conversationId),
            (prev) => {
              if (!prev) return prev;
              if (prev.messages.some((m) => m.id === msg.id)) return prev;
              return { ...prev, messages: [...prev.messages, msg] };
            },
          );
        }
        void qc.invalidateQueries({ queryKey: CONVERSATIONS_KEY });
      } catch {
        // Ignore malformed heartbeat/event payloads.
      }
    };

    const onRead = (event: MessageEvent<string>) => {
      try {
        const payload = JSON.parse(event.data) as { conversationId?: string };
        if (payload.conversationId) {
          void qc.invalidateQueries({
            queryKey: conversationDetailKey(payload.conversationId),
          });
        }
        void qc.invalidateQueries({ queryKey: CONVERSATIONS_KEY });
      } catch {
        // Ignore malformed event payloads.
      }
    };

    source.addEventListener("connected", onConnected);
    source.addEventListener("message:created", onCreated);
    source.addEventListener("conversation:read", onRead);

    return () => {
      source.removeEventListener("connected", onConnected);
      source.removeEventListener("message:created", onCreated);
      source.removeEventListener("conversation:read", onRead);
      source.close();
    };
  }, [enabled, qc]);
}
