import {
  askPublicAssistant as requestAssistantReply,
  subscribeNewsletter as requestNewsletterSubscription,
  submitPropertyInquiry as requestPropertyInquiry,
  submitUnitInquiry as requestUnitInquiry,
  submitPublicViewingRequest as requestViewingRequest,
  submitUnitViewingRequest as requestUnitViewingRequest,
} from "@/api/property.api";
import type { PublicAssistantHistoryMessage } from "@/api/property.api";

export function submitPropertyInquiry(
  propertyId: string,
  values: { name: string; phone: string; email: string; message: string },
  unitId?: string | null,
) {
  const payload = {
    name: values.name.trim(),
    phone: values.phone.trim(),
    email: values.email.trim(),
    message: values.message.trim(),
  };
  return unitId ? requestUnitInquiry(unitId, payload) : requestPropertyInquiry(propertyId, payload);
}

export function submitPublicViewingRequest(
  propertyId: string,
  values: {
    name: string;
    phone: string;
    email: string;
    preferredDate: string;
    preferredTime: string;
    note: string;
  },
  unitId?: string | null,
) {
  const payload = {
    name: values.name.trim(),
    phone: values.phone.trim(),
    email: values.email.trim(),
    preferredDate: values.preferredDate,
    preferredTime: values.preferredTime,
    note: values.note.trim() || undefined,
  };
  return unitId ? requestUnitViewingRequest(unitId, payload) : requestViewingRequest(propertyId, payload);
}

export function subscribeToNewsletter(email: string) {
  return requestNewsletterSubscription(email.trim());
}

export function toPublicAssistantHistory(
  messages: readonly PublicAssistantHistoryMessage[],
): PublicAssistantHistoryMessage[] {
  return messages
    .slice(-10)
    .map(({ role, content }) => ({ role, content: content.trim().slice(0, 500) }))
    .filter(({ content }) => content.length > 0);
}

export function sendPublicAssistantMessage(
  message: string,
  conversationHistory: readonly PublicAssistantHistoryMessage[] = [],
) {
  return requestAssistantReply(message, toPublicAssistantHistory(conversationHistory));
}
