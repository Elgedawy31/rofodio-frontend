import React from "react";
import {
  Calendar,
  MessageSquare,
  Users,
  UserMinus,
  Bell,
  FolderPlus,
  ListChecks,
  UserPlus,
  Video,
  CheckSquare,
  AlertCircle,
  Archive,
  ArchiveRestore,
  CalendarIcon,
  CalendarX,
  Workflow,
  XCircle,
  PartyPopper,
  ClipboardEdit,
  ClipboardX,
  PencilLine,
  Trash2,
  AtSign,
  MessageCircle,
  Building2,
  UserCheck,
  Mail,
  Clock,
} from "lucide-react";

/**
 * Returns a human-readable name for a notification type
 * @param notificationType The notification type identifier
 * @returns A human-readable notification name
 */
export const notificationName = (notificationType: string): string => {
  switch (notificationType) {
    // Project related
    case "newProject":
      return "New Project";
    case "projectArchived":
      return "Project Archived";
    case "projectUnarchived":
      return "Project Unarchived";
    case "newMembersInProject":
      return "New Members in Project";
    case "removedFromProject":
      return "Removed from Project";
    case "project_Notes_add":
      return "New Project Note Added";
    case "project_Notes_remove":
      return "Project Note Removed";
    case "project_flowChart_add":
      return "New Project Flowchart Added";
    case "project_flowChart_remove":
      return "Project Flowchart Removed";

    // Task related
    case "newTask":
      return "New Task";
    case "newIndependentTask":
      return "New Assigned Task";
    case "taskAssigned":
      return "Task Assigned";
    case "taskUpdated":
      return "Task Updated";
    case "newMemberInTask":
      return "New Member in Task";
    case "removedMemberFromTask":
      return "Removed Member from Task";
    case "subTasks_added":
      return "New Subtask Added";
    case "task_Notes_add":
      return "New Task Note Added";
    case "task_Notes_remove":
      return "Task Note Removed";
    case "task_flowChart_add":
      return "New Task Flowchart Added";
    case "task_flowChart_remove":
      return "Task Flowchart Removed";

    // Notice related
    case "newNotice":
      return "New Notice";
    case "newNoticeToTask":
      return "New Notice to Task";
    case "newNoticeToProject":
      return "New Notice to Project";
    case "notice updated":
    case "updatedNotice":
    case "noticeUpdated":
      return "Notice Updated";
    case "noticeTaskUpdated":
      return "Task Notice Updated";
    case "notice deleted":
    case "deletedNotice":
    case "noticeDeleted":
      return "Notice Deleted";
    case "noticeTaskDeleted":
      return "Task Notice Deleted";
    case "noticeUpdatedInProject":
      return "Notice Updated in Project";
    case "noticeDeletedFromProject":
      return "Notice Deleted from Project";

    // Channel related
    case "newChannel":
      return "New Channel";
    case "newMembersInChannel":
      return "New Members in Channel";
    case "removedFromChannel":
      return "Removed from Channel";
    case "channel deleted":
      return "Channel Deleted";

    // Department related
    case "newDepartment":
      return "New Department";

    // Event related
    case "newEvent":
      return "New Event";
    case "eventDeleted":
      return "Event Deleted";

    // Meeting related
    case "meetingScheduled":
      return "Meeting Scheduled";
    case "meetingReminder":
      return "Meeting Reminder";
    case "meetingInvite":
      return "Meeting Invite";

    // Appointment related
    case "appointmentScheduled":
      return "Appointment Scheduled";
    case "appointmentReminder":
      return "Appointment Reminder";
    case "appointmentDeleted":
      return "Appointment Deleted";
    case "newAppointment":
      return "New Appointment";
    case "appointmentCreated":
      return "Appointment Created";
    case "appointmentInvite":
      return "Appointment Invite";
    case "appointmentUpdated":
      return "Appointment Updated";
    case "appointmentRescheduled":
      return "Appointment Rescheduled";
    case "appointmentCancelled":
      return "Appointment Cancelled";

    // Message related
    case "newMessage":
    case "message":
      return "New Message";
    case "mention":
      return "You Were Mentioned";
    case "newSms":
      return "New SMS Message";

    // Default case
    default:
      return "Unknown Notification";
  }
};


/**
 * Returns an icon component for a notification type
 * @param type The notification type identifier
 * @returns A React icon component
 */
export const getNotificationIcon = (type: string): React.ReactElement => {
  switch (type) {
    // Project related
    case "newProject":
      return <FolderPlus className="text-indigo-500" size={16} />;
    case "projectArchived":
      return <Archive className="text-green-500" size={16} />;
    case "projectUnarchived":
      return <ArchiveRestore className="text-green-500" size={16} />;
    case "newMembersInProject":
      return <UserPlus className="text-green-500" size={16} />;
    case "removedFromProject":
      return <UserMinus className="text-red-500" size={16} />;
    case "project_Notes_add":
      return <ClipboardEdit className="text-blue-400" size={16} />;
    case "project_Notes_remove":
      return <ClipboardX className="text-red-500" size={16} />;
    case "project_flowChart_add":
      return <Workflow className="text-blue-400" size={16} />;
    case "project_flowChart_remove":
      return <Workflow className="text-red-500" size={16} />;

    // Task related
    case "newTask":
    case "newIndependentTask":
      return <ListChecks className="text-orange-500" size={16} />;
    case "taskAssigned":
      return <UserCheck className="text-green-500" size={16} />;
    case "taskUpdated":
      return <PencilLine className="text-blue-500" size={16} />;
    case "newMemberInTask":
      return <UserPlus className="text-teal-500" size={16} />;
    case "removedMemberFromTask":
      return <UserMinus className="text-red-500" size={16} />;
    case "subTasks_added":
      return <CheckSquare className="text-blue-500" size={16} />;
    case "task_Notes_add":
      return <ClipboardEdit className="text-blue-400" size={16} />;
    case "task_Notes_remove":
      return <ClipboardX className="text-red-500" size={16} />;
    case "task_flowChart_add":
      return <Workflow className="text-blue-400" size={16} />;
    case "task_flowChart_remove":
      return <Workflow className="text-red-500" size={16} />;

    // Notice related
    case "newNotice":
    case "newNoticeToProject":
    case "newNoticeToTask":
      return <AlertCircle className="text-yellow-500" size={16} />;
    case "notice updated":
    case "updatedNotice":
    case "noticeUpdated":
    case "noticeTaskUpdated":
    case "noticeUpdatedInProject":
      return <PencilLine className="text-blue-500" size={16} />;
    case "notice deleted":
    case "deletedNotice":
    case "noticeDeleted":
    case "noticeTaskDeleted":
    case "noticeDeletedFromProject":
      return <Trash2 className="text-red-500" size={16} />;

    // Channel related
    case "newChannel":
      return <FolderPlus className="text-green-500" size={16} />;
    case "newMembersInChannel":
      return <Users className="text-blue-500" size={16} />;
    case "removedFromChannel":
      return <UserMinus className="text-red-500" size={16} />;
    case "channel deleted":
      return <Trash2 className="text-red-500" size={16} />;

    // Department related
    case "newDepartment":
      return <Building2 className="text-blue-500" size={16} />;

    // Event related
    case "newEvent":
      return <PartyPopper className="text-purple-500" size={16} />;
    case "eventDeleted":
      return <XCircle className="text-red-500" size={16} />;

    // Meeting related
    case "meetingScheduled":
      return <Video className="text-purple-500" size={16} />;
    case "meetingReminder":
      return <Bell className="text-purple-500" size={16} />;
    case "meetingInvite":
      return <Video className="text-purple-500" size={16} />;

    // Appointment related
    case "appointmentScheduled":
      return <CalendarIcon className="text-purple-500" size={16} />;
    case "appointmentReminder":
      return <Bell className="text-purple-500" size={16} />;
    case "appointmentDeleted":
      return <CalendarX className="text-red-500" size={16} />;
    case "newAppointment":
      return <Calendar className="text-purple-500" size={16} />;
    case "appointmentCreated":
      return <Calendar className="text-green-500" size={16} />;
    case "appointmentInvite":
      return <Mail className="text-blue-500" size={16} />;
    case "appointmentUpdated":
      return <PencilLine className="text-blue-500" size={16} />;
    case "appointmentRescheduled":
      return <Clock className="text-orange-500" size={16} />;
    case "appointmentCancelled":
      return <XCircle className="text-red-500" size={16} />;

    // Message related
    case "newMessage":
    case "message":
      return <MessageSquare className="text-blue-400" size={16} />;
    case "mention":
      return <AtSign className="text-blue-500" size={16} />;
    case "newSms":
      return <MessageCircle className="text-green-500" size={16} />;

    // Default case
    default:
      return <Bell className="text-gray-500" size={16} />;
  }
};
