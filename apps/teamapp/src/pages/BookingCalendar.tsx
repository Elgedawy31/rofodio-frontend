import React, { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight, Clock } from "lucide-react";
import {
  format,
  startOfMonth,
  isSameDay,
  isSameMonth,
  addMonths,
  subMonths,
  startOfWeek,
  addDays,
} from "date-fns";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";
import * as yup from "yup";
import moment from "moment-timezone";
import showToast from "@rofodio/utils/show-toast";

interface BookingDetails {
  name: string;
  email: string;
  purpose: string;
}

interface Errors {
  name: string;
  email: string;
}

interface TimeSlot {
  startTime: string;
  endTime: string;
  isAvailable: boolean;
  originalStartTime: string;
  originalEndTime: string;
  bookingTypeId: string;
  localDate: string;
}

interface BookingType {
  _id: string;
  name: string;
  duration: number;
  description?: string;
  color: string;
}
interface Availability {
  date: string;
  dayOfWeek: number;
  timezone: string;
  hasSchedule?: boolean;
  slots?: TimeSlot[];
}

const validationSchema = yup.object().shape({
  name: yup
    .string()
    .required("Name is required")
    .min(2, "Name must be at least 2 characters")
    .max(50, "Name cannot exceed 50 characters")
    .matches(/^[a-zA-Z\s]+$/, "Name can only contain letters and spaces"),
  email: yup
    .string()
    .required("Email is required")
    .matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Invalid email format"),
});

const BookingCalendar = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [timeSlots, setTimeSlots] = useState<TimeSlot[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadingBooking, setLoadingBooking] = useState<boolean>(true);
  const [userName, setUserName] = useState<string>("");
  const [bookingTypes, setBookingTypes] = useState<BookingType[]>([]);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [showSuccessMessage, setShowSuccessMessage] = useState<boolean>(false);
  const [selectedBookingType, setSelectedBookingType] = useState<string | null>(
    null
  );
  const [showCalendar, setShowCalendar] = useState<boolean>(false);
  const [monthTimeSlots, setMonthTimeSlots] = useState<Availability[]>([]);
  const [cachedMonthsData, setCachedMonthsData] = useState<
    Map<string, Availability[]>
  >(new Map());
  const [availabilityByMonth, setAvailabilityByMonth] = useState<
    Map<string, Availability[]>
  >(new Map());
  const [bookingDetails, setBookingDetails] = useState<BookingDetails>({
    name: "",
    email: "",
    purpose: "",
  });

  const [errors, setErrors] = useState<Errors>({
    name: "",
    email: "",
  });

  const dayHeaders = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const firstDayOfMonth = startOfMonth(currentDate);
  const startDate = startOfWeek(firstDayOfMonth, { weekStartsOn: 0 });
  const daysToShow = Array(42)
    .fill(null)
    .map((_, i) => addDays(startDate, i));
  const getMonthKey = (date: Date): string => format(date, "yyyy-MM");

  useEffect(() => {
    if (id) {
      fetchAvailableDates();
      fetchBookingTypes();
    }
  }, [id]);

  // const convertTimeToLocalTimezone = (
  //   date: string,
  //   time: string,
  //   sourceTimezone: string
  // ): { date: Date; spansMultipleDays: boolean; affectedDates: string[] } => {
  //   try {
  //     // Handle case where date is an ISO string
  //     let dateStr = date;
  //     let timeStr = time;

  //     // If date contains 'T', it's an ISO string, so extract date and time parts
  //     if (date.includes("T")) {
  //       dateStr = date.split("T")[0];
  //       timeStr = time.split(".")[0]; // Remove milliseconds if present
  //     }

  //     // Create full ISO string
  //     const timeString = `${dateStr}T${timeStr}`;

  //     // Create moment object in source timezone
  //     const sourceDate = moment.tz(timeString, sourceTimezone);

  //     if (!sourceDate.isValid()) {
  //       console.warn("Invalid date detected:", { date, time, sourceTimezone });
  //       return {
  //         date: new Date(),
  //         spansMultipleDays: false,
  //         affectedDates: [dateStr],
  //       };
  //     }

  //     // Convert to local timezone
  //     const localDate = sourceDate.clone().tz(moment.tz.guess());

  //     return {
  //       date: localDate.toDate(),
  //       spansMultipleDays: !sourceDate
  //         .startOf("day")
  //         .isSame(localDate.startOf("day")),
  //       affectedDates: [localDate.format("YYYY-MM-DD")],
  //     };
  //   } catch (error) {
  //     console.warn("Error converting timezone:", {
  //       date,
  //       time,
  //       sourceTimezone,
  //       error,
  //     });
  //     return {
  //       date: new Date(date),
  //       spansMultipleDays: false,
  //       affectedDates: [date.split("T")[0]],
  //     };
  //   }
  // };

  function convertDateToLocalTimezone(
    dateString: string,
    timezone: string
  ): string {
    const cleanedDateString = dateString.replace("Z", "");
    const date = moment.tz(cleanedDateString, timezone);
    const localDate = date.clone().tz(moment.tz.guess());
    return localDate.format("YYYY-MM-DDTHH:mm:ss.SSSZ");
  }

  const fetchBookingTypes = async (): Promise<void> => {
    try {
      setLoadingBooking(true)
      const response = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL
        }/appointments/booking-types/user/${id}`
      );
      if (response.data.success) {
        setBookingTypes(response.data.data);
      }
    } catch (error) {
      showToast("Error fetching booking types", "error");
    } finally {
      setLoadingBooking(false)
    }
  };

  const fetchAvailableDates = async (): Promise<void> => {
    try {
      const response = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL
        }/recurring-schedule/dates/${id}`
      );
      if (response.data.success) {
        const availabilities = response.data?.data?.availabilities;
        // const exceptions = response.data?.data?.exceptions;
        const userName = response.data?.data?.user?.name;
        const sourceTimezone = response.data?.data?.timezone;
        setUserName(userName);

        const monthlyAvailabilities = new Map();

        availabilities.forEach((avail: Availability) => {
          const date: Date = new Date(avail.date);
          const monthKey: string = format(date, "yyyy-MM");

          if (!monthlyAvailabilities.has(monthKey)) {
            monthlyAvailabilities.set(monthKey, []);
          }

          monthlyAvailabilities.get(monthKey)?.push({
            date: avail.date,
            dayOfWeek: avail.dayOfWeek,
            timezone: sourceTimezone,
          });
        });

        setAvailabilityByMonth(monthlyAvailabilities);
      }
      setLoading(false);
    } catch (error) {
      showToast("Error fetching available dates", "error");
      setLoading(false);
    }
  };

  const formatTime = (time: string): string => {
    if (!time) return "";
    // const localTime = convertUTCToLocal(time);
    const localTime = time;
    const [hours, minutes] = localTime.split(":");
    const date = new Date();
    date.setHours(parseInt(hours), parseInt(minutes));
    return date
      .toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      })
      .toLowerCase();
  };

  const isDateAvailable = (date: Date): boolean => {
    if (!monthTimeSlots || monthTimeSlots.length === 0) return false;

    // Check if date is before today
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Set to start of day for accurate comparison

    if (date < today) return false;

    const localDateStr = format(date, "yyyy-MM-dd");
    return monthTimeSlots.some(
      (day) =>
        day.date === localDateStr && day.hasSchedule && (day.slots?.length ?? 0)
    );
  };

  const handleDateClick = (date: Date): void => {
    if (!isDateAvailable(date)) return;

    setSelectedDate(date);
    const selectedType = JSON.parse(
      localStorage.getItem("selectedBookingType") || "{}"
    );

    if (selectedType) {
      const formattedDate = format(date, "yyyy-MM-dd");
      const dayData = monthTimeSlots.find((day) => day.date === formattedDate);

      if (dayData && dayData.hasSchedule) {
        const sourceTimezone = dayData.timezone;
        localStorage.setItem("selectedTypeTimezone", sourceTimezone);

        // The slots are already converted to local time
        const relevantSlots = dayData.slots || [];

        // Sort slots by time
        relevantSlots.sort((a, b) => a.startTime.localeCompare(b.startTime));

        setTimeSlots(
          relevantSlots.map((slot) => ({
            startTime: slot.startTime.split("T")[1].split(".")[0], // Extract time only for display
            endTime: slot.endTime.split("T")[1].split(".")[0], // Extract time only for display
            isAvailable: true,
            originalStartTime: slot.originalStartTime,
            originalEndTime: slot.originalEndTime,
            bookingTypeId: selectedType._id,
            localDate: slot.localDate,
          }))
        );

        setSelectedSlot(null);
      } else {
        setTimeSlots([]);
      }
    }
  };

  const handleTimeSlotClick = (slot: TimeSlot): void => {
    setSelectedSlot({
      ...slot,
      startTime: slot.originalStartTime,
      endTime: slot.originalEndTime,
      bookingTypeId: slot.bookingTypeId,
    });
  };

  const handleConfirmBooking = async (): Promise<void> => {
    setIsSubmitting(true);

    try {
      await validationSchema.validate(
        {
          name: bookingDetails.name,
          email: bookingDetails.email,
        },
        { abortEarly: false }
      );
      setErrors({ name: "", email: "" });

      if (!selectedSlot) {
        throw new Error("No time slot selected");
      }

      const selectedType = JSON.parse(
        localStorage.getItem("selectedBookingType") || "{}"
      );
      const sourceTimezone = localStorage.getItem("selectedTypeTimezone") || "";

      // Convert times to UTC using the stored timezone
      // const startDate = selectedSlot.originalStartTime.split("T")[0];
      // const startTime = selectedSlot.originalStartTime
      //   .split("T")[1]
      //   .split(".")[0];
      // const endDate = selectedSlot.originalEndTime.split("T")[0];
      // const endTime = selectedSlot.originalEndTime.split("T")[1].split(".")[0];

      // Convert start time to UTC
      // const startConversion = convertTimeToLocalTimezone(
      //   startDate,
      //   startTime,
      //   sourceTimezone
      // );

      // Convert end time to UTC
      // const endConversion = convertTimeToLocalTimezone(
      //   endDate,
      //   endTime,
      //   sourceTimezone
      // );

      // Format as UTC ISO strings
      // const startTimeUTC = moment(startConversion.date).utc().format();
      // const endTimeUTC = moment(endConversion.date).utc().format();

      // formt as local times string
      const originalStartTime = selectedSlot.originalStartTime;
      const originalEndTime = selectedSlot.originalEndTime;

      const appointmentData = {
        bookingTypeId: selectedType._id,
        timezone: sourceTimezone,
        startTime: originalStartTime,
        endTime: originalEndTime,
        guestDetails: {
          name: bookingDetails.name,
          email: bookingDetails.email,
        },
        customResponses: [
          {
            question: "What topics would you like to discuss?",
            answer: bookingDetails.purpose,
          },
        ],
      };

      const response = await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}/appointments`,
        appointmentData,
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      if (response.status === 201) {
        setShowSuccessMessage(true);
        setTimeout(() => {
          setShowSuccessMessage(false);
          setSelectedDate(null);
          setSelectedSlot(null);
          setBookingDetails({
            name: "",
            email: "",
            purpose: "",
          });
          fetchAvailableDates();
          setTimeSlots([]);
        }, 2000);
        navigate("/teamApp/thank-you");
        // window.location.href = '/teamApp/thank-you';
      }
    } catch (error) {
      showToast("Error booking appointment", "error");
      if (axios.isAxiosError(error) && error.response?.data?.message) {
        window.alert(error.response.data.message);
      } else {
        window.alert(
          "There was an error booking your appointment. Please try again."
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBackToBookingTypes = (): void => {
    setShowCalendar(false);
    setSelectedBookingType(null);
    setSelectedDate(null);
    setSelectedSlot(null);
    localStorage.removeItem("selectedBookingType");
    localStorage.removeItem("selectedTypeTimezone");
  };

  const fetchMonthAvailability = async (
    typeId: string,
    date: Date = currentDate
  ): Promise<Availability[]> => {
    const monthKey = format(date, "yyyy-MM");
    const availableDays = availabilityByMonth.get(monthKey) || [];
    const daysWithSlots = new Map();

    try {
      for (const dayInfo of availableDays) {
        try {
          setLoading(true)
          const response = await axios.get(
            `${import.meta.env.VITE_API_BASE_URL
            }/appointments/booking-types/${typeId}?selectedDate=${dayInfo.date
            }&day=${dayInfo.dayOfWeek}`
          );

          if (response.data.success && response.data.data.slots.length > 0) {
            const sourceTimezone = response.data.data.schedule.timezone;
            const slots = response.data.data.slots;

            // Convert slots and track affected dates
            slots.forEach((slot: TimeSlot) => {
              const localStartTime = convertDateToLocalTimezone(
                slot.startTime,
                sourceTimezone
              );
              const localEndTime = convertDateToLocalTimezone(
                slot.endTime,
                sourceTimezone
              );
              const localStartDate = localStartTime.split("T")[0];
              const localEndDate = localEndTime.split("T")[0];

              const convertedSlot = {
                startTime: localStartTime,
                endTime: localEndTime,
                originalStartTime: slot.startTime,
                originalEndTime: slot.endTime,
                localDate: localStartDate,
              };

              // Add slots to start date
              if (!daysWithSlots.has(localStartDate)) {
                daysWithSlots.set(localStartDate, {
                  date: localStartDate,
                  dayOfWeek: new Date(localStartDate).getDay(),
                  timezone: sourceTimezone,
                  hasSchedule: true,
                  slots: [] as TimeSlot[],
                });
              }
              daysWithSlots.get(localStartDate)?.slots?.push(convertedSlot);

              // If the slot spans to next day, add it to that day too
              if (localStartDate !== localEndDate) {
                if (!daysWithSlots.has(localEndDate)) {
                  daysWithSlots.set(localEndDate, {
                    date: localEndDate,
                    dayOfWeek: new Date(localEndDate).getDay(),
                    timezone: sourceTimezone,
                    hasSchedule: true,
                    slots: [] as TimeSlot[],
                  });
                }
                // Add the slot to the next day as well
                daysWithSlots.get(localEndDate)?.slots?.push(convertedSlot);
              }
            });
          }
        } catch (error) {
          if (
            (axios.isAxiosError(error) && error.response?.status === 404) ||
            (axios.isAxiosError(error) &&
              error.response?.data?.message ===
              "Schedule not found for this day")
          ) {
            if (!daysWithSlots.has(dayInfo.date)) {
              daysWithSlots.set(dayInfo.date, {
                date: dayInfo.date,
                dayOfWeek: dayInfo.dayOfWeek,
                hasSchedule: false,
                slots: [],
              });
            }
          }
          continue;
        } finally {
          setLoading(false)
        }
      }

      return Array.from(daysWithSlots.values()).sort((a, b) =>
        a.date.localeCompare(b.date)
      );
    } catch (error) {
      showToast( "Error fetching month availability", "error");
      return [];
    }
  };

  const handleBookingTypeSelect = async (type: BookingType): Promise<void> => {
    localStorage.setItem("selectedBookingType", JSON.stringify(type));
    setSelectedBookingType(type._id);
    setShowCalendar(true);

    const monthKey = getMonthKey(currentDate);
    const monthAvailability = await fetchMonthAvailability(type._id);

    // Cache and set the data
    setCachedMonthsData(new Map([[monthKey, monthAvailability]]));
    setMonthTimeSlots(monthAvailability);
  };

  const handleMonthChange = async (newDate: Date): Promise<void> => {
    setCurrentDate(newDate);
    const selectedTypeStr = localStorage.getItem("selectedBookingType");

    if (selectedTypeStr) {
      const selectedType = JSON.parse(selectedTypeStr);
      const monthKey = getMonthKey(newDate);

      // Reset selections when changing months
      setSelectedDate(null);
      setSelectedSlot(null);
      setTimeSlots([]);

      try {
        let monthAvailability: Availability[] = [];

        if (cachedMonthsData.has(monthKey)) {
          const cachedData = cachedMonthsData.get(monthKey);
          if (cachedData) {
            monthAvailability = cachedData;
          }
        } else {
          monthAvailability = await fetchMonthAvailability(
            selectedType._id,
            newDate
          );
          const updatedCache = new Map(cachedMonthsData);
          updatedCache.set(monthKey, monthAvailability);
          setCachedMonthsData(updatedCache);
        }

        setMonthTimeSlots(monthAvailability);
      } catch (error) {
        showToast("Error changing month", "error");
        setMonthTimeSlots([]);
      }
    }
  };


  return loadingBooking ? (
    <div className="h-[100vh] flex justify-center items-center dark:bg-gray-900">
      <div className="w-full max-w-7xl h-fit mx-auto bg-white dark:bg-gray-800 rounded-lg shadow-lg animate-pulse p-6">
        <div className="h-8 w-64 bg-gray-200 dark:bg-gray-700 rounded mb-6"></div>
        <div className="grid grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 bg-gray-100 dark:bg-gray-700 rounded-lg"></div>
          ))}
        </div>
      </div>
    </div>
  ) : bookingTypes.length === 0 ? (
    <div className="h-[100vh] flex justify-center items-center dark:bg-gray-900">
      <div className="w-full max-w-7xl h-fit mx-auto bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
        <div className="text-center py-8">
          <h3 className="text-xl font-medium text-gray-700 dark:text-gray-200 mb-4">
            There are currently no available appointments to book.
          </h3>
          <p className="text-gray-500 dark:text-gray-400">
            Please check back later or contact support for assistance.
          </p>
        </div>
      </div>
    </div>
  ) : (
    <div className="h-[100vh] flex justify-center items-center dark:bg-gray-900">
      <div className="w-full max-w-7xl h-fit mx-auto bg-white dark:bg-gray-800 rounded-lg shadow-lg">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            Book an Appointment with{" "}
            <span className="text-primary-600">{userName ? userName : ""}</span>
          </h2>
          {showCalendar && (
            <button
              onClick={handleBackToBookingTypes}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
              Back to Booking Types
            </button>
          )}
        </div>

        <div className="px-6 py-8">
          <div className="flex flex-col md:flex-row gap-6">
            {/* booking types */}
            <div
              className={`${!showCalendar
                  ? "w-full grid grid-cols-3 px-16 py-4 gap-4 place-items-center"
                  : "hidden"
                }`}
            >
              {bookingTypes.map((type) => (
                <button
                  key={type._id}
                  onClick={() => handleBookingTypeSelect(type)}
                  className={`w-full h-full flex  gap-2 p-3 rounded-lg transition-all duration-300
                    ${selectedBookingType === type._id
                      ? "bg-primary-100 border-2 border-primary-500 shadow-md transform scale-[1.02]"
                      : "bg-gray-50 dark:bg-gray-900 hover:bg-gray-100 border border-gray-200 dark:border-gray-500 hover:border-primary-200"
                    }`}
                  style={{ borderLeft: `4px solid ${type.color}` }}
                >
                  <div className="flex flex-col items-start">
                    <span
                      className={`font-medium ${selectedBookingType === type._id
                          ? "text-primary-700"
                          : "text-gray-700 dark:text-gray-200"
                        }`}
                    >
                      {type.name}
                    </span>
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                      {type.duration} minutes
                    </span>
                    {type.description && (
                      <span className="text-sm text-gray-500 dark:text-gray-400">
                        {type.description}
                      </span>
                    )}
                  </div>
                  {selectedBookingType === type._id && (
                    <div className="absolute right-2 top-1/2 -translate-y-1/2">
                      <div className="w-2 h-2 rounded-full bg-primary-500"></div>
                    </div>
                  )}
                </button>
              ))}
            </div>

            {showCalendar && (
              <div className="flex gap-6 py-4 w-full transition-all duration-300">
                {/* Calendar Section */}
                <div
                  className={`space-y-4 border dark:border-gray-500 rounded-xl px-2 py-3 w-full md:w-6/12 ${selectedDate ? "" : " mx-auto"
                    }`}
                >
                  <div className="flex items-center justify-between mb-4">
                    <span className=" ml-2 text-lg font-semibold">
                      {format(currentDate, "MMMM yyyy")}
                    </span>
                    <div className="flex space-x-2">
                      <button
                        onClick={() =>
                          handleMonthChange(subMonths(currentDate, 1))
                        }
                        className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full"
                      >
                        <ChevronLeft className="h-5 w-5" />
                      </button>
                      <button
                        onClick={() =>
                          handleMonthChange(addMonths(currentDate, 1))
                        }
                        className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full"
                      >
                        <ChevronRight className="h-5 w-5" />
                      </button>
                    </div>
                  </div>

                  {loading ? (
                    <div className="animate-pulse space-y-2 py-4">
                      <div className="grid grid-cols-7 gap-1">
                        {dayHeaders.map((day) => (
                          <div key={day} className="text-center text-sm font-medium p-2">
                            <div className="h-4 w-full bg-gray-200 dark:bg-gray-700 rounded mx-auto"></div>
                          </div>
                        ))}
                        {Array(42).fill(null).map((_, idx) => {
                          // Simulate some available and unavailable dates
                          const isAvailable = idx % 5 !== 0;
                          const isCurrentMonth = idx > 6 && idx < 35;
                          
                          return (
                            <div key={idx} className="text-center flex justify-center p-2">
                              <div className={`
                                w-8 h-8 rounded-full mx-auto
                                ${isAvailable ? 
                                  'bg-primary-100 dark:bg-gray-600' : 
                                  'bg-gray-100 dark:bg-gray-800'
                                }
                                ${isCurrentMonth ? '' : 'opacity-50'}
                              `}></div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-7 gap-1">
                      {dayHeaders.map((day) => (
                        <div
                          key={day}
                          className="text-center text-sm font-medium p-2"
                        >
                          {day}
                        </div>
                      ))}

                      {daysToShow.map((day, idx) => {
                        const isAvailable = isDateAvailable(day);
                        const isSelected =
                          selectedDate && isSameDay(day, selectedDate);
                        const isCurrentMonth = isSameMonth(day, currentDate);

                        return (
                          <div
                            key={idx}
                            className="text-center flex justify-center p-2"
                          >
                            <button
                              onClick={() =>
                                isAvailable && handleDateClick(day)
                              }
                              disabled={!isAvailable}
                              title={
                                !isAvailable
                                  ? "No available slots on this date"
                                  : ""
                              }
                              className={`
                                w-8 h-8 rounded-full flex items-center justify-center
                                group relative shrink-0
                                ${!isCurrentMonth ? "text-gray-400" : ""}
                                ${isSelected ? "bg-primary-500 text-white " : ""
                                }
                                ${isAvailable && !isSelected
                                  ? "bg-primary-50 text-primary-600 hover:bg-primary-100 dark:bg-gray-500 dark:text-primary-100 dark:hover:bg-gray-600"
                                  : ""
                                }
                                ${!isAvailable
                                  ? "cursor-not-allowed text-gray-300"
                                  : ""
                                }
                            `}
                            >
                              {format(day, "d")}
                              {!isAvailable && !isCurrentMonth && (
                                <span className="invisible group-hover:visible absolute -top-8 left-1/2 -translate-x-1/2 bg-gray-800 text-white text-xs py-1 px-2 rounded whitespace-nowrap">
                                  No available slots
                                </span>
                              )}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Time Slots Section */}
                {selectedDate && (
                  <div className="space-y-4 w-6/12">
                    <h3 className="font-medium text-lg">
                      {selectedDate
                        ? format(selectedDate, "MMMM d, yyyy")
                        : "Select a date"}
                    </h3>
                    {timeSlots.length > 0 && (
                      <div className="mt-6 max-h-96 overflow-y-auto custom-scrollbar">
                        <h4 className="font-medium mb-2">Available Times</h4>

                        <div className="space-y-2 px-2">
                          {timeSlots.map((slot, index) => {
                            return (
                              <button
                                key={index}
                                onClick={() => handleTimeSlotClick(slot)}
                                className={`
                                w-full flex items-center gap-2 p-3 rounded-lg
                                transition-all duration-300 ease-in-out
                                transform hover:scale-[1.02]
                                ${selectedSlot &&
                                    selectedSlot.originalStartTime ===
                                    slot.originalStartTime
                                    ? "bg-gradient-to-r from-primary-500 to-primary-600 text-white border-2 border-primary-600 shadow-lg scale-[1.02] ring-2 ring-primary-200 ring-offset-2"
                                    : "bg-gray-50 hover:bg-gray-100 text-gray-700 hover:shadow-md border border-gray-200 dark:text-gray-300 dark:bg-gray-900 dark:border-gray-500"
                                  }
                            `}
                              >
                                <Clock
                                  className={`h-4 w-4 transition-colors duration-300 
                                    ${selectedSlot &&
                                      selectedSlot.originalStartTime ===
                                      slot.originalStartTime
                                      ? "text-white"
                                      : "text-gray-500"
                                    }`}
                                />
                                <span className="flex-1 text-left">
                                  {formatTime(slot.startTime)} -{" "}
                                  {formatTime(slot.endTime)}
                                </span>
                                {selectedSlot &&
                                  selectedSlot.originalStartTime ===
                                  slot.originalStartTime && (
                                    <div className="flex items-center">
                                      <div className="h-2 w-2 rounded-full bg-white animate-pulse"></div>
                                    </div>
                                  )}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                )}
                {/* book form */}
                {selectedSlot && (
                  <div className="space-y-4 mt-4 w-5/12">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        Your Name
                      </label>
                      <input
                        type="text"
                        value={bookingDetails.name}
                        onChange={async (e) => {
                          const value = e.target.value;
                          setBookingDetails((prev) => ({
                            ...prev,
                            name: value,
                          }));
                          try {
                            await validationSchema.validateAt("name", {
                              name: value,
                            });
                            setErrors((prev) => ({ ...prev, name: "" }));
                          } catch (err) {
                            setErrors((prev) => ({
                              ...prev,
                              name:
                                err instanceof Error
                                  ? err.message
                                  : "Invalid name",
                            }));
                          }
                        }}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent
                        transition-all duration-200 ease-in-out
                        hover:border-primary-300 dark:bg-gray-900 dark:border-gray-500 dark:placeholder:text-gray-500"
                        placeholder="Enter your full name"
                      />
                      {errors.name && (
                        <p className="text-red-500 text-sm mt-1">
                          {errors.name}
                        </p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        Email Address
                      </label>
                      <input
                        type="email"
                        value={bookingDetails.email}
                        onChange={async (e) => {
                          const value = e.target.value;
                          setBookingDetails((prev) => ({
                            ...prev,
                            email: value,
                          }));
                          try {
                            await validationSchema.validateAt("email", {
                              email: value,
                            });
                            setErrors((prev) => ({ ...prev, email: "" }));
                          } catch (err) {
                            setErrors((prev) => ({
                              ...prev,
                              email:
                                err instanceof Error
                                  ? err.message
                                  : "Invalid email",
                            }));
                          }
                        }}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent
                        transition-all duration-200 ease-in-out
                        hover:border-primary-300 dark:bg-gray-900 dark:border-gray-500 dark:placeholder:text-gray-500"
                        placeholder="Enter your email"
                      />
                      {errors.email && (
                        <p className="text-red-500 text-sm mt-1">
                          {errors.email}
                        </p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        What topics would you like to discuss?
                      </label>
                      <input
                        type="text"
                        value={bookingDetails.purpose}
                        onChange={(e) =>
                          setBookingDetails((prev) => ({
                            ...prev,
                            purpose: e.target.value,
                          }))
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent
                        transition-all duration-200 ease-in-out
                        hover:border-primary-300 dark:bg-gray-900 dark:border-gray-500 dark:placeholder:text-gray-500"
                        placeholder="e.g., Product strategy, Marketing plan"
                      />
                    </div>

                    <button
                      onClick={handleConfirmBooking}
                      disabled={
                        !bookingDetails.name ||
                        !bookingDetails.email ||
                        isSubmitting
                      }
                      className="w-full bg-primary-500 text-white py-2 px-4 rounded-lg hover:bg-primary-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isSubmitting ? (
                        <div className="flex items-center justify-center gap-2">
                          <div className="w-6 h-6 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
                          <span className="font-medium">Processing your booking...</span>
                        </div>
                      ) : (
                        "Confirm Booking"
                      )}
                    </button>
                    {showSuccessMessage && (
                      <div className="fixed top-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg transition-opacity duration-300 ease-in-out opacity-100">
                        Booking confirmed successfully!
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingCalendar;
