import { FetchedAppointment } from "@rofodio/types/calendar";
import { format } from "date-fns";
import { EditIcon, Trash2 } from "lucide-react";
import moment from "moment-timezone";
import showToast from "@rofodio/utils/show-toast";

interface AppointmentCardProps {
  appointment: FetchedAppointment;
  userId: string;
  setOpenEditModal: (open: boolean) => void;
  setSelectedAppointmentForEdit: (appointment: FetchedAppointment) => void;
  setAppointmentToDelete: React.Dispatch<
    React.SetStateAction<FetchedAppointment | null>
  >;
  setDeleteModalOpen: (open: boolean) => void;
}

interface ConvertedTime {
  date: Date;
  spansMultipleDays: boolean;
  affectedDates: string[];
}

const AppointmentCard = ({
  appointment,
  userId,
  setOpenEditModal,
  setSelectedAppointmentForEdit,
  setAppointmentToDelete,
  setDeleteModalOpen,
}: AppointmentCardProps) => {
  const convertTimeToLocalTimezone = (
    date: string,
    time: string,
    sourceTimezone?: string
  ): ConvertedTime => {
    try {
      const userTimezone = sourceTimezone || "UTC";
      // Handle case where date is an ISO string
      let dateStr = date;
      let timeStr = time;

      // If date contains 'T', it's an ISO string, so extract date and time parts
      if (date.includes("T")) {
        dateStr = date.split("T")[0];
        timeStr = time.split(".")[0]; // Remove milliseconds if present
      }

      // Create full ISO string
      const timeString = `${dateStr}T${timeStr}`;
      // Create moment object in source timezone
      const sourceDate = moment.tz(timeString, userTimezone);

      if (!sourceDate.isValid()) {
        console.warn("Invalid date detected:", { date, time, sourceTimezone });
        return {
          date: new Date(),
          spansMultipleDays: false,
          affectedDates: [dateStr],
        };
      }

      // Convert to local timezone
      const localDate = sourceDate.clone().tz(moment.tz.guess());

      return {
        date: localDate.toDate(),
        spansMultipleDays: !sourceDate
          .startOf("day")
          .isSame(localDate.startOf("day")),
        affectedDates: [localDate.format("YYYY-MM-DD")],
      };
    } catch (error) {
      showToast("Error converting timezone", "error");
      return {
        date: new Date(date),
        spansMultipleDays: false,
        affectedDates: [date.split("T")[0]],
      };
    }
  };

  // Convert the times using the same logic
  const startConversion = convertTimeToLocalTimezone(
    appointment.startTime,
    appointment.startTime.split("T")[1].split(".")[0],
    appointment.timezone
  );

  const endConversion = appointment.endTime
    ? convertTimeToLocalTimezone(
        appointment.endTime,
        appointment.endTime.split("T")[1].split(".")[0],
        appointment.timezone
      )
    : null;

  // Use the converted times
  const startTime = startConversion.date;
  const endTime = endConversion ? endConversion.date : null;

  const formattedDate = format(startTime, "MMM dd, yyyy");
  const formattedTime = format(startTime, "h:mm a");
  const formattedEndTime = endTime ? format(endTime, "h:mm a") : null;

  const allAttendees = [
    // Handle regular attendees if they exist
    ...(appointment.attendees?.map((att) => ({
      id: att._id,
      name:
        typeof att.name === "object"
          ? `${att.name?.first} ${att.name?.last}`.trim()
          : att.name,
      email: att.email,
    })) || []),
    // Handle guestDetails if they exist (both for regular appointments and booking types)
    ...(appointment.guestDetails?.map((guest) => ({
      id: `guest-${guest._id}`,
      name: guest.name,
      email: guest.email,
    })) || []),
  ];

  return (
    <div
      key={appointment._id}
      className="bg-white dark:bg-gray-700 rounded-lg shadow-sm p-3 border border-gray-100 dark:border-gray-600 hover:border-indigo-300 dark:hover:border-indigo-500 transition-colors duration-150"
    >
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
          {formattedTime}
          {formattedEndTime ? ` - ${formattedEndTime}` : ""}
        </span>
        <span className="text-xs text-gray-500 dark:text-gray-400">
          {formattedDate}
        </span>
        {userId === appointment.host && (
          <div className="flex gap-2">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setOpenEditModal(true);
                setSelectedAppointmentForEdit(appointment);
              }}
              className="p-1 text-primary-500 hover:text-primary-500 dark:text-primary-400 dark:hover:text-blue-400 transition-colors"
            >
              <EditIcon size={14} />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setAppointmentToDelete(appointment);
                setTimeout(() => {
                  setDeleteModalOpen(true);
                }, 0);
              }}
              className="p-1 text-gray-500 hover:text-red-500 dark:text-gray-400 dark:hover:text-red-400 transition-colors"
            >
              <Trash2 size={14} />
            </button>
          </div>
        )}
      </div>
      <h4 className="font-medium text-gray-900 dark:text-gray-100 text-xs mb-1">
        {appointment.title}
      </h4>
      {appointment.description && (
        <p className="text-xs text-gray-600 dark:text-gray-300 mb-2 line-clamp-2">
          {appointment.description}
        </p>
      )}
      <div className="flex flex-wrap gap-1">
        {allAttendees.map((attendee) => (
          <span
            key={attendee.id}
            className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-gray-100 dark:bg-gray-600 text-gray-600 dark:text-gray-300"
          >
            {attendee.name || attendee.email}
          </span>
        ))}
      </div>
    </div>
  );
};

export default AppointmentCard;
