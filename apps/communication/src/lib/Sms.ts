export interface SendSMSRecipient {
  id: string;
  name?: string;
  phoneNumber: string;
}

export interface SendSMSData {
  recipientIds?: (string | { id: string; phoneNumberId: string })[];
  messageBody: string;
  templateId?: string | null;
  isGroup?: boolean;
  groupId?: string | null;
  directPhoneNumbers?: string[];
  mediaUrls?: string[];
}

// Types for SMS response
export interface SendSMSRecipientResponse {
  id?: string;
  phoneNumber: string;
  model: string;
  status: string;
  error?: string;
  name?: string;
  avatar?: string | null;
  email?: string;
  isDeleted: boolean;
  deletedAt?: string | null;
  deletedBy?: string | null;
}

export interface SendSMSSender {
  _id: string;
  name: string;
  email: string;
  phoneNumber: string;
  avatar: string | null;
}

export interface SendSMSResponseData {
  _id: string;
  sender: SendSMSSender;
  recipients: SendSMSRecipientResponse[];
  messageBody: string;
  mediaUrls: string[];
  template: string | null;
  groupId: string | null;
  isGroupMessage: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SendSMSApiResponse {
  success: boolean;
  count: number;
  total: number;
  totalPages: number;
  currentPage: number;
  message: string;
  data: SendSMSResponseData;
}

// Error response type
export interface ErrorResponse {
  status?: number;
  message: string;
  data?: any;
  errors?: Record<string, string>;
  error?: string;
}

//* get all sms
interface Sender {
  _id: string;
  name: string;
  email: string;
  phoneNumber: string;
  avatar: string | null;
}

export interface AllSMSRecipient {
  id?: string;
  name?: string | { first: string; last: string };
  avatar?: string;
  email?: string;
  phoneNumber: string;
  model: string;
  status: string;
  error?: string;
  deliveredAt?: string;
  twilioMessageId?: string;
  isDeleted: boolean;
  deletedAt: string | null;
  deletedBy: string | null;
}

export interface SMS {
  _id: string;
  sender: Sender;
  recipients: AllSMSRecipient[];
  messageBody: string;
  mediaUrls: string[];
  template: string | null;
  groupId: string | null;
  isGroupMessage: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface GetAllSMSResponse {
  success: boolean;
  count: number;
  total: number;
  totalPages: number;
  currentPage: number;
  data: SMS[];
}

export interface GetAllSMSParams {
  page?: number;
  limit?: number;
  sort?: string | null;
  search?: string | null;
  status?: string | null;
  template?: string | null;
  date?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  messageStatus?: string | null;
  showDeleted?: boolean;
  adminViewOwnOnly?: boolean;
}

//* get all conversation
interface LastMessage {
  body: string;
  status: string;
  sentAt: string;
  isSentByMe: boolean;
}

export interface ConversationItem {
  lastMessage: LastMessage;
  messageCount: number;
  lastActivity: string;
  isDeleted: boolean;
  conversationId: string;
  participants: Participant[];
}

export interface ConversationResponse {
  success: boolean;
  count: number;
  total: number;
  totalPages: number;
  currentPage: number;
  data: ConversationItem[];
}

export interface GetContactConversationParams {
  contactId: string;
  contactId2: string;
  showDeleted?: boolean;
  page?: number;
  append?: boolean;
}

//* soft delete sms
interface DeleteSMSRecipient {
  id?: string;
  model: string;
  status: string;
  isDeleted: boolean;
  _id: string;
  deletedAt?: string;
  deletedBy?: string;
  error?: string;
  directPhoneNumber?: string;
}

interface SoftDeleteSMSResponse {
  success: boolean;
  message: string;
  data: {
    _id: string;
    sender: string;
    recipient: DeleteSMSRecipient[];
    messageBody: string;
    mediaUrls: string[];
    template: string | null;
    groupId: string | null;
    isGroupMessage: boolean;
    workspace: string;
    createdAt: string;
    updatedAt: string;
    __v: number;
  };
}

export interface SoftDeleteSMSParams {
  smsId: string;
  recipientId: string;
}

export interface DeleteSMSReturnData
  extends Omit<SoftDeleteSMSResponse, "data"> {
  smsId: string;
  recipientId: string;
  data: SoftDeleteSMSResponse["data"] | PermanentDeleteSMSResponse["data"];
}

//* permenat delete sms
interface PermanentDeleteSMSResponse {
  success: boolean;
  message: string;
  data: {
    messageId: string;
    recipientId: string;
    deletedAt: string;
    deletedBy: string;
    remainingRecipients?: number;
    completelyDeleted?: boolean;
  };
}

export interface PermanentDeleteSMSParams {
  messageId: string;
  recipientId: string;
}

export interface PermanentDeleteSMSReturnData
  extends Omit<PermanentDeleteSMSResponse, "data"> {
  messageId: string;
  recipientId: string;
  data: PermanentDeleteSMSResponse["data"];
}

//* restore sms
export interface RestoreRecipient
  extends Omit<
    DeleteSMSRecipient,
    "error" | "directPhoneNumber" | "deletedAt" | "deletedBy"
  > {
  deletedAt: string | null;
  deletedBy: string | null;
}

interface RestoreSMSResponse {
  success: boolean;
  message: string;
  data: {
    _id: string;
    sender: string;
    recipient: RestoreRecipient[];
    messageBody: string;
    mediaUrls: string[];
    template: string | null;
    groupId: string | null;
    isGroupMessage: boolean;
    workspace: string;
    createdAt: string;
    updatedAt: string;
    __v: number;
  };
}

export interface RestoreSMSParams {
  smsId: string;
  recipientId: string;
}

export interface RestoreSMSReturnData extends Omit<RestoreSMSResponse, "data"> {
  smsId: string;
  recipientId: string;
  data: RestoreSMSResponse["data"];
}

//* schedule sms
interface Name {
  first: string;
  last: string;
}

interface ScheduleSender extends Omit<Sender, "name" | "phoneNumber" | "_id"> {
  id: string | { _id: string };
  name: Name;
  phone: string;
}

export interface ContactRecipient {
  id: string;
  name: string;
  avatar: string;
  email: string;
  phoneNumber: string;
  model: "Contact";
  status: string;
  twilioMessageId?: string | null;
}

export interface DirectNumberRecipient {
  phoneNumber: string;
  model: "DirectNumber";
  status: string;
  twilioMessageId?: string | null;
}

export type Recipient = ContactRecipient | DirectNumberRecipient;

export interface ScheduledSMS {
  _id: string;
  sender: ScheduleSender;
  recipients: Recipient[];
  messageBody: string;
  mediaUrls: string[];
  template: string | null;
  sendAt: string;
  lastRescheduledAt: string;
  isOwnMessage: boolean;
  senderType: string;
}

export interface ScheduleSMSResponse {
  success: boolean;
  count: number;
  total: number;
  totalPages: number;
  currentPage: number;
  data: ScheduledSMS;
}

export interface ScheduleSMSData {
  recipients: (string | { id: string; phoneNumberId: string })[];
  messageBody: string;
  sendAt: string;
  templateId?: string | null;
  mediaUrls?: string[];
  directPhoneNumbers?: string[]; // Array of phone numbers
}

//* update schedule sms
type ScheduleRecipient = ContactRecipient | DirectNumberRecipient;

interface UpdatedScheduledSMS {
  _id: string;
  sender: ScheduleSender;
  recipients: ScheduleRecipient[];
  messageBody: string;
  mediaUrls: string[];
  template: string | null;
  sendAt: string;
  lastRescheduledAt: string;
}

export interface UpdateSMSResponse {
  success: boolean;
  count: number;
  total: number;
  totalPages: number;
  currentPage: number;
  data: UpdatedScheduledSMS;
}

type UpdateAction = "add" | "remove";

interface UpdateSMSData {
  messageBody?: string;
  sendAt?: string;
  templateId?: string | null;
  recipients?: string[];
  directPhoneNumbers?: string[];
  action?: UpdateAction;
}

export interface UpdateSMSParams {
  id: string;
  updateData: UpdateSMSData;
}

//* get all schedule conversations
interface ScheduledMessage {
  body: string;
  status: "scheduled" | string; // Add other possible status values if needed
  scheduledFor: string;
  lastRescheduledAt: string;
}
export interface ScheduledConversation {
  sender: {
    id: string;
    name: string;
    phoneNumber: string;
    model: string;
  };
  recipient: {
    id: string;
    name: string;
    phone: string;
    avatar: string;
    email: string | null;
    model: string;
  };
  lastScheduledMessage: {
    body: string;
    status: string;
    scheduledFor: string; // ISO date string
    lastRescheduledAt: string; // ISO date string
  };
  messageCount: number;
  nextScheduledDate: string; // ISO date string
}

// export interface ScheduledConversation {
//   recipientId: string;
//   name: string;
//   phone: string;
//   avatar: string | null;
//   email: string | null;
//   lastScheduledMessage: ScheduledMessage;
//   messageCount: number;
//   nextScheduledDate: string;
//   model: "DirectNumber" | "Contact" | string; // Add other possible models if needed
//   participants?: Array<{
//     contactId: string;
//     name: string;
//     phoneNumber: string | null;
//     avatar: string | null;
//     model: string;
//     role: string;
//   }>;
// }

export interface Participant {
  contactId: string;
  name: string;
  phoneNumber: string | null;
  avatar: string | null;
  model: string;
  role: string;
}

export interface GetScheduleConversationResponse {
  success: boolean;
  count: number;
  total: number;
  totalPages: number;
  currentPage: number;
  data: ScheduledConversation[];
}

export interface GetScheduleConversationParams {
  page?: number;
  limit?: number;
  showDeleted?: boolean;
  append?: boolean;
}

//* get scheudle contact sms
export interface ContactScheduledSMSResponse {
  success: boolean;
  count: number;
  total: number;
  totalPages: number;
  currentPage: number;
  data: ScheduledSMS[];
}

export interface GetContactScheduledSMSParams {
  contactId: string;
  page?: number;
  append?: boolean;
  showDeleted?: boolean;
  contactId2: string;
}

//* permanent delete schedule

export interface PermanentDeleteScheduleSMSResponse
  extends Omit<PermanentDeleteSMSResponse, "data"> {
  messageId: string;
  recipientId: string;
  data: {
    messageId: string;
    recipientId: string;
    completelyDeleted: boolean;
  };
}

//* get all conversations

export interface AllConversationsResponse {
  count: number;
  currentPage: number;
  data: ConversationItem[];
  success: boolean;
  total: number;
  totalPages: number;
}

export interface GetAllConversationsParams {
  page?: number;
  limit?: number;
  showDeleted?: boolean;
  append?: boolean;
}

//* get all templates
interface PhoneNumberObject {
  number?: string | null;
  forwardingNumber?: string | null;
  status: string;
  lastCallTime: string | null;
}

export interface TemplateRecipient {
  _id: string;
  phoneNumber:
    | string
    | PhoneNumberObject
    | { status: string; lastCallTime: string | null };
  email: string;
  name: string;
  model: "User" | "Contact" | "DirectNumber";
  avatar: string | null;

  //! check this again
  details?: string;
  phoneNumberId: string;
}

interface CreatedBy {
  id: string;
  name: string;
  email: string;
  phoneNumber: string | { status: string; lastCallTime: string | null };
  avatar: string | null;
}

export interface TemplateResponse {
  id: string;
  title: string;
  messageBody: string;
  createdBy: CreatedBy;
  recipients: TemplateRecipient[];
  directPhoneNumbers?: string[];
  usageCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface GetAllTemplateParams {
  page?: number;
  limit?: number;
  sort?: string | null;
  search?: string | null;
  showDeleted?: boolean;
  append?: boolean;
}

export interface AllTemplateResponse
  extends Omit<AllConversationsResponse, "count" | "data"> {
  data: TemplateResponse[];
}

//* create template

export interface CreateTemplateResponse {
  success: boolean;
  total: number;
  totalPages: number;
  currentPage: number;
  data: TemplateResponse;
}

export interface CreateTemplateData {
  title: string;
  messageBody: string;
  targetRecipients?: (string | { id: string; phoneNumberId: string })[];
  directPhoneNumbers?: string[];
}

//* update template

export interface UpdateTemplateResponse {
  success: boolean;
  message: string;
  data: TemplateResponse;
}

interface UpdateTemplateData {
  title?: string;
  messageBody?: string;
  targetRecipients?: (string | { id: string; phoneNumberId: string })[];
  recipientsToRemove?: string[];
  directPhoneNumbers?: string[];
  directNumbersToRemove?: string[];
}

export interface UpdateTemplateParams {
  id: string;
  updateData: UpdateTemplateData;
}

//* delete template
export interface DeleteTemplateResponse {
  success: boolean;
  total: number;
  totalPages: number;
  currentPage: number;
  data: TemplateResponse;
}

//* update setting
type TimeUnit = "second" | "minute" | "hour" | null;

interface MessageSendingSpeed {
  timeUnit: TimeUnit;
  messagesPerUnit: number | null;
}

interface RetrySettings {
  maxRetries: number | null;
  retryInterval: number | null; // in seconds
}
export interface SMSSettingsResponse {
  _id: string;
  userId: string;
  workspace: string;
  flashSmsEnabled: boolean;
  messageSendingSpeed: MessageSendingSpeed;
  retrySettings: RetrySettings;
  createdAt: string;
  updatedAt: string;
  __v: number;
}

export interface SMSSettingsData {
  flashSmsEnabled: boolean;
  messageSendingSpeed: MessageSendingSpeed;
  retrySettings: RetrySettings;
}

export interface UpdateSMSSettingsResponse {
  success: boolean;
  message: string;
  data: SMSSettingsResponse;
}

//* reset setting

export interface ResetSMSSettingsApiResponse {
  success: boolean;
  message: string;
  data: SMSSettingsResponse;
}

//* upload mms
interface UploadedMMSFile {
  name: string;
  size: string;
  url?: string; // Adding optional url field in case it's returned
}

export interface UploadMMSMediaResponse extends Array<UploadedMMSFile> {}
