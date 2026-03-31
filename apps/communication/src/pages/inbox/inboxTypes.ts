import {
  SMS,
  ScheduledSMS,
  ConversationItem,
  ScheduledConversation,
} from "../../lib/Sms";

export type UnifiedMessage =
  | SMS
  | ScheduledSMS
  | ConversationItem
  | ScheduledConversation
  | null;

export function isSMS(message: UnifiedMessage): message is SMS {
  return !!message && "recipients" in message && !("sendAt" in message);
}

export function isScheduledSMS(
  message: UnifiedMessage
): message is ScheduledSMS {
  return !!message && "sendAt" in message;
}

export function isConversationItem(
  message: UnifiedMessage
): message is ConversationItem {
  return !!message && "contactId" in message && !("sendAt" in message);
}

export function isScheduledConversation(
  message: UnifiedMessage
): message is ScheduledConversation {
  return !!message && "recipientId" in message;
}

export interface UnifiedMessagesResponse {
  data: UnifiedMessage[];
  count: number;
  total: number;
  currentPage?: number;
  totalPages?: number;
}

export interface InboxHeaderMessages {
  data?: ConversationItem[];
  count?: number;
  total?: number;
  currentPage?: number;
  totalPages?: number;
}

export interface InboxBodyMessages {
  data?: Array<SMS | ScheduledSMS>;
  count?: number;
  total?: number;
}

export type ConversationType = ConversationItem | ScheduledConversation | null;
