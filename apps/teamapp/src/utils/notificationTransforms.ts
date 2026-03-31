import { NOTIFICATION_TYPES } from "../constants/notifications";

export interface EmailNotification {
  _id: string;
  id: string;
  type: string;
  title: string;
  data: {
    message: string;
    subject: string;
    from: string;
    email: any;
  };
  createdAt: string;
  isRead: boolean;
  isEmail: boolean;
  createdBy: {
    name: string;
    avatar: null;
  };
}

export const transformEmailsToNotifications = (
  emails: any[]
): EmailNotification[] => {
  return emails.map((email) => ({
    _id: `email-${email.uid}`,
    id: `email-${email.uid}`,
    type: NOTIFICATION_TYPES.EMAIL,
    title: "New Email",
    data: {
      message: `From: ${email.from}`,
      subject: email.subject,
      from: email.from,
      email: email,
    },
    createdAt: email.date,
    isRead: email.seen,
    isEmail: true,
    createdBy: {
      name: email.from.split("<")[0].trim() || email.from,
      avatar: null,
    },
  }));
};

export const truncateText = (text: string, maxLength: number = 50): string => {
  if (!text) return "";
  return text.length > maxLength ? text.substring(0, maxLength) + "..." : text;
};
