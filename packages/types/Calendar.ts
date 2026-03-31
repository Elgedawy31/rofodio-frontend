// User Interfaces

import { User } from "./Auth";
import { Project } from "./ProjectsKanban";
import { Notice, SubTask, Task } from "./TasksKanban";

// export interface User {
//   id: string;
//   email: string;
//   name: string | { first: string; last: string };
//   avatar: string | null;
// }

export interface CreatedByUser {
  id: string;
  email: string;
  name: string | { first: string; last: string };
  avatar: string | null;
}

export interface Attendee {
  _id?: string;
  id?: string;
  email: string;
  name?: string | { first?: string; last?: string };
  avatar?: string | null;
  responseStatus?: string; // Added for compatibility with GoogleCalendarAttendee
}

export interface Account {
  email: string;
  token: string;
  tokenExpiry: string;
}

interface FlowChart {
  _id: string;
  file: string;
}
// Event Interfaces
export interface FetchedEvent {
  id: string;
  title: string;
  description: string;
  createdBy: CreatedByUser | null;
  startTime: string;
  endTime: string;
  attendees: Attendee[];
  externalAttendees: User[];
  // createdAt: string;
  recurrencePattern?: string | null;

  isRecurring?: boolean;
  _id?: string;
}

// export interface RecurringEvent {
//   id: string;
//   title: string;
//   description?: string;
//   attendees: Attendee[];
//   externalAttendees?: Attendee[];
//   createdAt: string;
//   createdBy: User;
//   startTime: string;
//   endTime: string;
//   recurrencePattern?: string;
// }

interface EventOriginalTask {
  id: string;
  _id?: string;
  title: string;
  description: string;
  startDate: string;
  deadline: string;
  createdBy: CreatedByUser | null;
  attendees: Attendee[];
  externalAttendees: User[];
  isRecurring?: boolean;
  type?: string;
  recurrencePattern?: string | null;
  isRecurringInstance?: boolean;
  recurringEventId?: string;
  occurrenceIndex?: number;
  sameDayEvent?: boolean;
  specificDate?: string;
}

export interface ConvertedEvent {
  id: string;
  _id?: string;
  eventName: string;
  description: string;
  eventColor: string;
  eventStart: Date | null;
  eventEnd: Date | null;
  status: string;
  type: string;
  originalTask?: EventOriginalTask;
  isRecurringInstance?: boolean;
  isRecurring?: boolean;
  occurrenceIndex?: number;
  recurringEventId?: string;
  recurrencePattern?: string | null;

  title?: string;
  createdBy?: CreatedByUser | null;
  isDailyEvent?: boolean;
  forcedSameDay?: boolean;
  sameDayEvent?: boolean;
  specificDate?: string;
  isFromDetailsModal?: boolean;
}

export type PartialConvertedEvent = Partial<ConvertedEvent>;

// export interface Notice {
//   user: string;
//   content: string;
//   attachments: string[];
//   _id?: string;
//   created_at?: string;
// }

export interface ConvertedTask {
  id?: string;
  _id?: string;
  eventName: string;
  eventColor: string;
  eventStart: Date | null;
  eventEnd: Date | null;
  description: string;
  originalTask: Task;
}

export interface ConvertedGoogleEvent {
  id: string;
  eventName: string;
  eventColor: string;
  eventStart: Date | null;
  eventEnd: Date | null;
  description: string;
  originalTask: {
    attendees: GoogleCalendarAttendee[];
    id: string;
    title: string;
    description: string;
    deadline: string | Date;
    startDate?: string | Date;
    type: string;
    subTasks?: SubTask[];
  };

  type: string;
  status: string;
}
// export interface SubTask {
//   _id: string;
//   title: string;
//   completed: boolean;
//   archived: boolean;
// }

// Google Calendar Interfaces
export interface GoogleCalendarEvent {
  kind: "calendar#event";
  etag: string;
  id: string;
  status: string;
  htmlLink: string;
  created: string;
  updated: string;
  summary: string;
  description?: string;
  creator: GoogleCalendarUser;
  organizer: GoogleCalendarUser;
  start: GoogleCalendarEventDateTime;
  end: GoogleCalendarEventDateTime;
  iCalUID: string;
  sequence: number;
  attendees?: GoogleCalendarAttendee[];
  guestsCanInviteOthers: boolean;
  reminders: GoogleCalendarReminders;
  eventType: string;
}

interface GoogleCalendarUser {
  email: string;
  self?: boolean;
}

interface GoogleCalendarEventDateTime {
  dateTime?: string | Date;
  timeZone: string;
  date?: string;
}

interface GoogleCalendarAttendee extends Attendee {
  email: string;
  responseStatus?: string;
}

interface GoogleCalendarReminders {
  useDefault: boolean;
}

// Appointment Interfaces
export interface FetchedAppointment {
  _id: string;
  id?: string;
  title: string;
  description?: string;
  attendees: Attendee[];
  bookingType?: string;
  bufferTimeAfter?: number;
  bufferTimeBefore?: number;
  color?: string;
  createdAt: string;
  updatedAt: string;
  duration: number;
  startTime: string;
  endTime: string;
  status: string;
  timezone: string;
  host: string;
  guestDetails?: GuestDetail[];
  meetingDetails?: MeetingDetails;
  previousTimes?: {
    startTime: string;
    endTime: string;
    changedAt: string;
    _id: string;
  }[];
  rescheduleCount?: number;
  location?: string;
  maxAttendeesCount?: number;
  isActive?: boolean;
  name?: string;
  slug?: string;
  userId?: string;
  customQuestions?: any[];
  __v?: number;

  // Added for compatibility with EventOriginalTask
  specificDate?: string | Date | null;
  recurrencePattern?: string | null;
  isRecurringInstance?: boolean;
  recurringEventId?: string;
  occurrenceIndex?: number;
  sameDayEvent?: boolean;
}

export interface ConvertedAppointment {
  _id: string;
  id: string;
  title: string;
  description: string;
  color: string;
  eventColor: string;
  eventName: string;
  eventStart: Date | null;
  eventEnd: Date | null;
  bookingType: string;
  bufferTimeBefore: number;
  bufferTimeAfter: number;
  duration: number;
  location: string;
  maxAttendeesCount: number;
  isActive: boolean;
  slug: string;
  userId: string;
  host: string;
  createdAt: string;
  updatedAt: string;
  meetingDetails: MeetingDetails;
  guestDetails: GuestDetail[];
  attendees: string[]; // Assuming attendees are an array of user IDs
  customQuestions: any[]; // Adjust type if needed
  flowChart?: FlowChart[]; // If present
  notices?: Notice[]; // If present
  startDate: Date;
  deadline: Date;
  timezone: string;
  status: string;
  type: string;
  originalTask: FetchedAppointment;
}

interface GuestDetail {
  _id: string;
  email: string;
  name: string;
  responses: any[];
}

interface MeetingDetails {
  type: string;
}

export interface PopupState {
  isOpen: boolean;
  date: Date | null;
  tasks: CombinedGeneralEvent[];
  position: {
    top?: number;
    left?: number;
  };
}

export interface CombinedGeneralEvent {
  id?: string;
  _id?: string;
  title?: string;
  description?: string;
  eventName?: string;
  eventColor?: string;
  eventStart?: Date | string | null;
  eventEnd?: Date | string | null;
  startDate?: Date | string | null;
  deadline?: Date | string | null;
  status?: string;
  type?: string;
  archived?: boolean;
  assignedTo?: CreatedByUser[];
  createdBy?: CreatedByUser | null;
  createdAt?: string;
  project?: CalendarProject | null;
  subTasks?: SubTask[];
  updatedAt?: string;
  attendees?: User[] | GoogleCalendarAttendee[] | string[];
  externalAttendees?: User[];
  isRecurring?: boolean;
  isRecurringInstance?: boolean;
  recurringEventId?: string;
  occurrenceIndex?: number;
  recurrencePattern?: string | null;
  sameDayEvent?: boolean;
  specificDate?: Date | string | null;
  isDailyEvent?: boolean;
  forcedSameDay?: boolean;
  bookingType?: string;
  bufferTimeBefore?: number;
  bufferTimeAfter?: number;
  duration?: number;
  location?: string;
  maxAttendeesCount?: number;
  isActive?: boolean;
  slug?: string;
  userId?: string;
  host?: string;
  meetingDetails?: MeetingDetails;
  guestDetails?: GuestDetail[];
  customQuestions?: any[];
  flowChart?: FlowChart[];
  notices?: Notice[];
  attachments?: string[];
  timezone?: string;
  isPrivate?: boolean;
  invitees?: MeetingUserForCal[];
  name?: string;
  startTime?: string;
  directInfo?: {
    requesterName: string;
    requesterEmail: string;
  };
  // Support all possible originalTask variations
  originalTask?:
    | EventOriginalTask
    | ConvertedEvent
    | Task
    | ConvertedTask
    | ConvertedGoogleEvent
    | FetchedAppointment
    | ConvertedAppointment
    | ScheduledMeetingForCal
    | {
        attendees: GoogleCalendarAttendee[];
        id?: string;
        title: string;
        description: string;
        deadline: string | Date;
        startDate?: string | Date;
        type: string;
        SubTasks?: SubTask[];
      }
    | CalendarProject;
}

export interface GeneralOriginalTask {
  originalTask:
    | (EventOriginalTask & { specificDate?: Date | null })
    | (ConvertedEvent & { specificDate?: Date | null })
    | (Task & { specificDate?: Date | null })
    | (ConvertedTask & { specificDate?: Date | null })
    | (ConvertedGoogleEvent & { specificDate?: Date | null })
    | (FetchedAppointment & { specificDate?: Date | null })
    | (ConvertedAppointment & { specificDate?: Date | null })
    | ({
        attendees: GoogleCalendarAttendee[];
        id: string;
        title: string;
        description: string;
        deadline: string | Date;
        startDate?: string | Date;
        type: string;
        SubTasks?: SubTask[];
        specificDate?: Date | null;
      } & { specificDate?: Date | null })
    | (CalendarProject & { specificDate?: Date | null });
}

export type ClickedTask =
  | (EventOriginalTask & { specificDate?: Date | null })
  | (ConvertedEvent & { specificDate?: Date | null })
  | (Task & { specificDate?: Date | null })
  | (ConvertedTask & { specificDate?: Date | null })
  | (ConvertedGoogleEvent & { specificDate?: Date | null })
  | (FetchedAppointment & { specificDate?: Date | null })
  | (ConvertedAppointment & { specificDate?: Date | null })
  | {
      attendees: GoogleCalendarAttendee[];
      id: string;
      title: string;
      description: string;
      deadline: string | Date;
      startDate?: string | Date;
      type: string;
      SubTasks?: SubTask[];
      specificDate?: Date | null;
    }
  | (CalendarProject & { specificDate?: Date | null })
  | CombinedGeneralEvent;

export interface CalendarProject extends Project {
  columnColor: string;
}

export interface EventToDelete {
  id: string;
  _id: string;
  title: string;
  eventStart: string; // ISO date string
  isFromDetailsModal: boolean;
  specificDate: Date;
  originalTask: FetchedEvent;
}

// meetings sections
interface MeetingUserForCal {
  _id: string;
  name: {
    first: string;
    last: string;
  };
  email: string;
  avatar: string;
}

export interface ScheduledMeetingForCal {
  id: string;
  name: string;
  isPrivate: boolean;
  invitees: MeetingUserForCal[];
  createdBy: MeetingUserForCal;
  workspaceId: string;
  startTime: string; // ISO date string
}

export interface MeetingDataForCal {
  scheduled: ScheduledMeetingForCal[];
  active: any[]; // Update this if the shape of `active` meetings is known
}
