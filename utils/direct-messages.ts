import type {
  ConversationMessageDto,
  ConversationSummaryDto,
} from "@/lib/api/direct-messages.api";

export interface ConversationDisplayItem {
  conversation: ConversationSummaryDto;
  hasMultipleLeasesForProperty: boolean;
  leaseShortRef: string;
}

export function getShortLeaseRef(leaseId: string): string {
  const cleaned = leaseId.trim();
  if (cleaned.length <= 6) return cleaned;
  return `…${cleaned.slice(-6)}`;
}

/**
 * Preserves every lease-level conversation as its own independent row.
 * Never merges message histories, never sums unread counts, and only marks
 * rows that share the same counterparty + property so the UI can show lease context.
 */
export function buildConversationDisplayItems(
  conversations: readonly ConversationSummaryDto[],
): ConversationDisplayItem[] {
  const counts = new Map<string, number>();
  for (const conv of conversations) {
    const key = `${conv.counterparty.id}:${conv.propertyTitle.trim().toLowerCase()}`;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  return conversations.map((conversation) => {
    const key = `${conversation.counterparty.id}:${conversation.propertyTitle.trim().toLowerCase()}`;
    return {
      conversation,
      hasMultipleLeasesForProperty: (counts.get(key) ?? 0) > 1,
      leaseShortRef: getShortLeaseRef(conversation.leaseId),
    };
  });
}

/**
 * Resolves the active conversation ID without ever redirecting a requested
 * conversationId or leaseId to a different lease's conversation.
 */
export function resolveActiveConversationId(
  conversations: readonly ConversationSummaryDto[],
  selectedId: string | null,
  queryConversationId: string | null,
  queryLeaseId: string | null,
): string | null {
  if (selectedId && conversations.some((c) => c.id === selectedId)) {
    return selectedId;
  }
  if (queryConversationId && conversations.some((c) => c.id === queryConversationId)) {
    return queryConversationId;
  }
  if (queryLeaseId) {
    const byLease = conversations.find((c) => c.leaseId === queryLeaseId);
    if (byLease) return byLease.id;
  }
  return conversations[0]?.id ?? null;
}

/**
 * Deduplicates messages by id and keeps them in stable chronological order.
 * Safe when combining paginated older pages with live SSE message:created events.
 */
export function mergeConversationMessages(
  existing: readonly ConversationMessageDto[],
  incoming: readonly ConversationMessageDto[],
): ConversationMessageDto[] {
  const map = new Map<string, ConversationMessageDto>();
  for (const msg of existing) map.set(msg.id, msg);
  for (const msg of incoming) map.set(msg.id, msg);
  return Array.from(map.values()).sort((a, b) => {
    const timeDiff = Date.parse(a.createdAt) - Date.parse(b.createdAt);
    if (timeDiff !== 0) return timeDiff;
    return a.id.localeCompare(b.id);
  });
}
