export const NOTIFICATIONS_CONFIG = {
  PAGE_SIZE: 10,
  EMAIL_LIMIT: 20,
  MAX_RECENT_EMAILS: 5,
  TEXT_TRUNCATE_LENGTH: 50,
  SUBJECT_TRUNCATE_LENGTH: 60,
} as const;

export const NOTIFICATION_TYPES = {
  // Channel notifications
  NEW_CHANNEL: "newChannel",
  NEW_MEMBERS_IN_CHANNEL: "newMembersInChannel",

  // Project notifications
  NEW_PROJECT: "newProject",
  PROJECT: "project",
  PROJECT_UPDATED: "projectUpdated",
  NEW_MEMBERS_IN_PROJECT: "newMembersInProject",
  REMOVED_FROM_PROJECT: "removedFromProject",
  PROJECT_ARCHIVED: "projectArchived",
  PROJECT_UNARCHIVED: "projectUnarchived",
  PROJECT_NOTES_ADD: "project_Notes_add",
  PROJECT_NOTES_REMOVE: "project_Notes_remove",
  PROJECT_FLOWCHART_ADD: "project_flowChart_add",
  PROJECT_FLOWCHART_REMOVE: "project_flowChart_remove",

  // Task notifications
  NEW_TASK: "newTask",
  SUBTASKS_ADDED: "subTasks_added",
  NEW_MEMBER_IN_TASK: "newMemberInTask",
  REMOVED_MEMBER_FROM_TASK: "removedMemberFromTask",
  NEW_INDEPENDENT_TASK: "newIndependentTask",
  NEW_NOTICE: "newNotice",
  NOTICE_UPDATED: "notice updated",
  UPDATED_NOTICE: "updatedNotice",
  NOTICE_DELETED: "notice deleted",
  DELETED_NOTICE: "deletedNotice",
  NEW_NOTICE_TO_PROJECT: "newNoticeToProject",
  TASK_FLOWCHART_REMOVE: "task_flowChart_remove",

  // Message notifications
  NEW_MESSAGE: "newMessage",
  MESSAGE: "message",
  MENTION: "mention",

  // SMS notifications
  NEW_SMS: "newSms",
  SMS: "sms",

  // Appointment/Calendar notifications
  NEW_APPOINTMENT: "newAppointment",
  APPOINTMENT_SCHEDULED: "appointmentScheduled",
  APPOINTMENT_DELETED: "appointmentDeleted",
  MEETING_INVITE: "meetingInvite",
  NEW_EVENT: "newEvent",
  EVENT_DELETED: "eventDeleted",
  APPOINTMENT_CREATED: "appointmentCreated",
  APPOINTMENT_UPDATED: "appointmentUpdated",
  APPOINTMENT_INVITE: "appointmentInvite",
  NEW_BOOKING: "newBooking",

  // Email
  EMAIL: "email",
} as const;

export const NOTIFICATION_ROUTES = {
  MESSENGER: "/messenger",
  PROJECTS: "/productivity/projects",
  KANBAN: "/productivity/projects/kanban/board",
  SMS_INBOX: "/communication/sms/inbox",
  CALENDAR: "/calendar",
  EMAIL: "/email/email",
} as const;
