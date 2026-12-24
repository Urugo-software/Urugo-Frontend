import api from "@/lib/axios";

export interface ConversationCounterpartyDto {
  id: string;
  name: string;
  email: string;
  phoneNumber: string | null;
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

export interface ConversationDetailDto {
  conversation: ConversationSummaryDto;
  messages: ConversationMessageDto[];
}

export async function listConversations(): Promise<ConversationSummaryDto[]> {
  const res = await api.get<{ data: { conversations: ConversationSummaryDto[] } }>(
    "/api/messages/conversations",
  );
  return res.data.data.conversations;
}

export async function getConversation(conversationId: string): Promise<ConversationDetailDto> {
  const res = await api.get<{ data: ConversationDetailDto }>(
    `/api/messages/conversations/${encodeURIComponent(conversationId)}`,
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
