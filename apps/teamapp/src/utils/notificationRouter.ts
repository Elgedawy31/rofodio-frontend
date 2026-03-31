import { NavigateFunction } from "react-router-dom";
import {
  NOTIFICATION_TYPES,
  NOTIFICATION_ROUTES,
} from "../constants/notifications";

export interface NotificationRouter {
  route: (notification: any) => void;
}

export const createNotificationRouter = (
  navigate: NavigateFunction,
  user?: any
): NotificationRouter => {
  const route = (notification: any): void => {
    if (notification.isEmail) {
      navigate(`${NOTIFICATION_ROUTES.EMAIL}/${notification.data.email?.uid}`);
      return;
    }

    const { type, data } = notification;

    switch (type) {
      // Channel notifications
      case NOTIFICATION_TYPES.NEW_CHANNEL:
      case NOTIFICATION_TYPES.NEW_MEMBERS_IN_CHANNEL:
        navigate(NOTIFICATION_ROUTES.MESSENGER, {
          state: {
            channelId: data?.entityId,
            chatType: data?.channelType || "channel",
          },
        });
        break;

      // Project notifications
      case NOTIFICATION_TYPES.NEW_PROJECT:
      case NOTIFICATION_TYPES.PROJECT:
      case NOTIFICATION_TYPES.PROJECT_UPDATED:
      case NOTIFICATION_TYPES.NEW_MEMBERS_IN_PROJECT:
      case NOTIFICATION_TYPES.REMOVED_FROM_PROJECT:
      case NOTIFICATION_TYPES.PROJECT_ARCHIVED:
      case NOTIFICATION_TYPES.PROJECT_UNARCHIVED:
      case NOTIFICATION_TYPES.PROJECT_NOTES_ADD:
      case NOTIFICATION_TYPES.PROJECT_NOTES_REMOVE:
      case NOTIFICATION_TYPES.PROJECT_FLOWCHART_ADD:
      case NOTIFICATION_TYPES.PROJECT_FLOWCHART_REMOVE:
        navigate(`${NOTIFICATION_ROUTES.PROJECTS}/${data?.entityId}`);
        break;

      // Task notifications
      case NOTIFICATION_TYPES.NEW_TASK:
      case NOTIFICATION_TYPES.SUBTASKS_ADDED:
      case NOTIFICATION_TYPES.NEW_MEMBER_IN_TASK:
      case NOTIFICATION_TYPES.REMOVED_MEMBER_FROM_TASK:
      case NOTIFICATION_TYPES.NEW_INDEPENDENT_TASK:
      case NOTIFICATION_TYPES.NEW_NOTICE:
      case NOTIFICATION_TYPES.NOTICE_UPDATED:
      case NOTIFICATION_TYPES.UPDATED_NOTICE:
      case NOTIFICATION_TYPES.NOTICE_DELETED:
      case NOTIFICATION_TYPES.DELETED_NOTICE:
      case NOTIFICATION_TYPES.NEW_NOTICE_TO_PROJECT:
      case NOTIFICATION_TYPES.TASK_FLOWCHART_REMOVE:
        navigate(
          `${NOTIFICATION_ROUTES.KANBAN}?type=${data.type}&id=${data.entityId}`
        );
        break;

      // Message notifications
      case NOTIFICATION_TYPES.NEW_MESSAGE:
      case NOTIFICATION_TYPES.MESSAGE:
      case NOTIFICATION_TYPES.MENTION:
        navigate(NOTIFICATION_ROUTES.MESSENGER, {
          state: {
            channelId: data?.conversationId,
            chatType: data?.conversationType || "channel",
            userId: notification?.createdBy?.id || user?.id,
          },
        });
        break;

      // SMS notifications
      case NOTIFICATION_TYPES.NEW_SMS:
      case NOTIFICATION_TYPES.SMS:
        navigate(NOTIFICATION_ROUTES.SMS_INBOX, {
          state: {
            conversationId: data?.conversationId,
          },
        });
        break;

      // Calendar/Appointment notifications
      case NOTIFICATION_TYPES.NEW_APPOINTMENT:
      case NOTIFICATION_TYPES.APPOINTMENT_SCHEDULED:
      case NOTIFICATION_TYPES.APPOINTMENT_DELETED:
      case NOTIFICATION_TYPES.MEETING_INVITE:
      case NOTIFICATION_TYPES.NEW_EVENT:
      case NOTIFICATION_TYPES.EVENT_DELETED:
      case NOTIFICATION_TYPES.APPOINTMENT_CREATED:
      case NOTIFICATION_TYPES.APPOINTMENT_UPDATED:
      case NOTIFICATION_TYPES.APPOINTMENT_INVITE:
      case NOTIFICATION_TYPES.NEW_BOOKING:
        navigate(NOTIFICATION_ROUTES.CALENDAR, {
          state: {
            appointmentId: data?.entityId,
          },
        });
        break;

      default:
        console.warn(`Unknown notification type: ${type}`);
        break;
    }
  };

  return { route };
};
