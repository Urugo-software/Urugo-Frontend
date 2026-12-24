import api from "@/lib/axios";

export type ConversationReadOnlyReason = "LEASE_INACTIVE" | "ACCOUNT_SUSPENDED" | null;

export interface ConversationCounterpartyDto {
  id: string;
  name: string;
  image: string | null;
}

export interface ConversationLastMessageDto {
  id: string;
  senderId: string;
  body: string;
  createdAt: string;
}

export interface ConversationSummaryDto {
  id: string;
  leaseId: string;
  leaseStatus: string;
  canSend: boolean;
  readOnlyReason: ConversationReadOnlyReason;
  landlordId: string;
  renterId: string;
  lastMessageAt: string | null;
  propertyTitle: string;
  propertyAddress: string;
  counterparty: ConversationCounterpartyDto;
  lastMessage: ConversationLastMessageDto | null;
  unreadCount: number;
}

export interface ConversationMessageDto {
  id: string;
  conversationId: string;
  senderId: string;
  body: string;
  readAt: string | null;
  createdAt: string;
}

export interface ConversationMessagePaginationDto {
  limit: number;
  hasMore: boolean;
  nextCursor: string | null;
}

export interface ConversationDetailDto {
  conversation: ConversationSummaryDto;
  messages: ConversationMessageDto[];
  pagination: ConversationMessagePaginationDto;
}

export async function listConversations(): Promise<ConversationSummaryDto[]> {
  const res = await api.get<{ data: { conversations: ConversationSummaryDto[] } }>(
    "/api/messages/conversations",
  );
  return res.data.data.conversations;
}

export async function getConversation(
  conversationId: string,
  options?: { limit?: number; before?: string | null },
): Promise<ConversationDetailDto> {
  const params: Record<string, string | number> = {};
  if (options?.limit) params.limit = options.limit;
  if (options?.before) params.before = options.before;
  const res = await api.get<{ data: ConversationDetailDto }>(
    `/api/messages/conversations/${encodeURIComponent(conversationId)}`,
    { params },
  );
  return res.data.data;
}

export async function sendConversationMessage(
  conversationId: string,
  body: string,
): Promise<ConversationMessageDto> {
  const res = await api.post<{ data: { message: ConversationMessageDto } }>(
    `/api/messages/conversations/${encodeURIComponent(conversationId)}`,
    { body },
  );
  return res.data.data.message;
}

export async function markConversationRead(conversationId: string): Promise<void> {
  await api.patch(`/api/messages/conversations/${encodeURIComponent(conversationId)}/read`);
}

export function buildMessagesStreamUrl(): string {
  const base = (api.defaults.baseURL ?? "").replace(/\/+$/, "");
  return `${base}/api/messages/stream`;
}
