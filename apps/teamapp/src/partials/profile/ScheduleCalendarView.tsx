import React, { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight, X, Plus, Save } from "lucide-react";
import {
    format,
    startOfMonth,
    isSameDay,
    isSameMonth,
    addMonths,
    subMonths,
    startOfWeek,
    addDays,
    startOfDay,
} from "date-fns";
import Cookies from "js-cookie";
import axios from "axios";
import showToast from "@rofodio/utils/show-toast";
import DeleteModal from "@rofodio/ui/delete-modal";

interface TimeRange {
    startTime: string;
    endTime: string;
    isAvailable?: boolean;
}

interface Schedule {
    day: string;
    timeRanges: TimeRange[];
    startDate?: string;
    endDate?: string;
}

interface Exception {
    date: string;
    timeRanges: TimeRange[];
    id?: string;
}

interface ScheduleCalendarViewProps {
    schedules: Schedule[];
    exceptions: Exception[];
    onEditSlot: (day: string, slotIndex: number, timeRange: TimeRange) => void;
    onDeleteSlot: (day: string, rangeIndex: number) => void;
    onUpdateExceptions: () => Promise<void>;
}

const dayToApiDayMap: { [key: string]: number } = {
    Sunday: 0,
    Monday: 1,
    Tuesday: 2,
    Wednesday: 3,
    Thursday: 4,
    Friday: 5,
    Saturday: 6,
};

const ScheduleCalendarView: React.FC<ScheduleCalendarViewProps> = ({
    schedules,
    exceptions,
    onUpdateExceptions,
}) => {
    const [currentDate, setCurrentDate] = useState<Date>(new Date());
    const [selectedDate, setSelectedDate] = useState<Date | null>(new Date());
    const [exceptionsMap, setExceptionsMap] = useState<{ [key: string]: Exception }>({});
    const [isEditing, setIsEditing] = useState<boolean>(false);
    const [hasUnsavedChanges, setHasUnsavedChanges] = useState<boolean>(false);
    const [currentTimeRanges, setCurrentTimeRanges] = useState<TimeRange[]>([]);
    const [editingSlotIndex, setEditingSlotIndex] = useState<number | null>(null);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [currentInput, setCurrentInput] = useState<TimeRange>({
        startTime: "08:00",
        endTime: "17:00",
    });

    const firstDayOfMonth = startOfMonth(currentDate);
    const startDate = startOfWeek(firstDayOfMonth, { weekStartsOn: 0 }); // Start from Sunday
    const daysToShow = Array(42)
        .fill(null)
        .map((_, i) => addDays(startDate, i));

    const dayHeaders = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    const handleCalendarDayClick = (day: Date) => {
        setSelectedDate(day);
    };

    useEffect(() => {
        if (selectedDate) {
            const dateString = format(selectedDate, "yyyy-MM-dd");

            if (exceptionsMap[dateString]) {
                setCurrentTimeRanges(exceptionsMap[dateString].timeRanges);
            } else {
                const defaultSchedule = schedules.find(
                    (s) => s.day === format(selectedDate, "EEEE")
                );
                if (defaultSchedule) {
                    setCurrentTimeRanges(defaultSchedule.timeRanges);
                } else {
                    setCurrentTimeRanges([]);
                }
            }
            setHasUnsavedChanges(false);
        }
    }, [selectedDate, exceptionsMap, schedules]);

    useEffect(() => {
        if (Array.isArray(exceptions)) {
            const validExceptions = exceptions;

            const exceptionMap: { [key: string]: Exception } = {};
            validExceptions.forEach((exception) => {
                const dateStr = format(new Date(exception.date), "yyyy-MM-dd");

                exceptionMap[dateStr] = {
                    ...exception,
                    date: dateStr,
                    timeRanges: exception.timeRanges,
                };
            });

            setExceptionsMap(exceptionMap);
        }
    }, [exceptions]);

    const formatTime = (time: string) => {
        if (!time) return "";
        const [hours, minutes] = time.split(":");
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

    const handleDeleteSlot = async (index: number) => {


        const newTimeRanges = currentTimeRanges.filter((_, idx) => idx !== index);
        setCurrentTimeRanges(newTimeRanges);
        setHasUnsavedChanges(true);
    };

    const handleSaveAllChanges = async () => {
        if (!selectedDate) return;

        try {
            const token = Cookies.get("token");
            const dateStr = format(selectedDate, "yyyy-MM-dd");
            const existingException = exceptionsMap[dateStr];
            const dayName = format(selectedDate, "EEEE");
            const currentDayIndex = dayToApiDayMap[dayName];

            if (currentTimeRanges.length === 0 && existingException?.id) {
                await axios.post(
                    `${import.meta.env.VITE_API_BASE_URL
                    }/recurring-schedule/exception/${existingException.id}`,
                    {
                        date: dateStr,
                        dayOfWeek: currentDayIndex,
                        timeRanges: [],
                        typeException: "modify",
                        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
                    },
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                            "Content-Type": "application/json",
                        },
                    }
                );

                const updatedExceptionsMap = { ...exceptionsMap };
                delete updatedExceptionsMap[dateStr];
                setExceptionsMap(updatedExceptionsMap);
                setHasUnsavedChanges(false);
                onUpdateExceptions?.();
                return;
            }

            const requestData = {
                date: dateStr,
                dayOfWeek: currentDayIndex,
                timeRanges: currentTimeRanges.map((range) => ({
                    startTime: range.startTime,
                    endTime: range.endTime,
                    isAvailable: true,
                })),
                timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
            };

            if (existingException?.id) {
                await axios.post(
                    `${import.meta.env.VITE_API_BASE_URL
                    }/recurring-schedule/exception/${existingException.id}`,
                    {
                        ...requestData,
                        typeException: "modify",
                    },
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                            "Content-Type": "application/json",
                        },
                    }
                );
            } else {
                await axios.post(
                    `${import.meta.env.VITE_API_BASE_URL
                    }/recurring-schedule/exception`,
                    requestData,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                            "Content-Type": "application/json",
                        },
                    }
                );
            }

            setExceptionsMap((prev) => ({
                ...prev,
                [dateStr]: {
                    ...requestData,
                    timeRanges: currentTimeRanges,
                },
            }));

            setHasUnsavedChanges(false);
            onUpdateExceptions?.();
        } catch (error) {
            showToast("Error saving exceptions", "error");
        }
    };

    const handleEditSlot = (index: number, timeRange: TimeRange) => {
        if (!selectedDate) return;
        setIsEditing(true);
        setCurrentInput({
            startTime: timeRange.startTime,
            endTime: timeRange.endTime,
        });
        setEditingSlotIndex(index);
    };

    const handleTimeChange = (field: keyof TimeRange, value: string) => {
        setCurrentInput((prev) => ({
            ...prev,
            [field]: value,
        }));
    };

    const getCurrentSchedule = () => {
        if (selectedDate) {
            const dateString = format(selectedDate, "yyyy-MM-dd");

            if (exceptionsMap[dateString]) {
                // Return the exception schedule if it exists
                return {
                    day: format(selectedDate, "EEEE"),
                    timeRanges: exceptionsMap[dateString].timeRanges,
                    isException: true,
                    date: selectedDate,
                    id: exceptionsMap[dateString].id,
                };
            }

            const defaultSchedule = schedules.find(
                (s) => s.day === format(selectedDate, "EEEE")
            );
            if (defaultSchedule && defaultSchedule.timeRanges.length > 0) {
                return {
                    ...defaultSchedule,
                    isException: false,
                    date: selectedDate,
                };
            }
        }
        return null;
    };

    return (
        <div className="w-full space-y-4">
            {/* header */}
            <div className="space-y-4 flex flex-col justify-center items-center py-5 border dark:border-gray-500 rounded-xl px-4">
                <h3 className="text-2xl font-semibold text-center text-gray-900 dark:text-gray-100">
                    Specific Dates
                </h3>
                <p>Select if you're only available on specific dates.</p>
            </div>

            {/* Calendar */}
            <div className="bg-white dark:bg-gray-800 rounded-lg border dark:border-gray-500">
                <div className="p-4">
                    <div className="flex items-center justify-between mb-4">
                        <span className="text-lg font-semibold">
                            {format(currentDate, "MMMM yyyy")}
                        </span>
                        <div className="flex space-x-2">
                            <button
                                onClick={() => setCurrentDate(subMonths(currentDate, 1))}
                                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full"
                            >
                                <ChevronLeft className="h-5 w-5" />
                            </button>
                            <button
                                onClick={() => setCurrentDate(addMonths(currentDate, 1))}
                                disabled={
                                    currentDate.getFullYear() === new Date().getFullYear() &&
                                    currentDate.getMonth() === 11
                                }
                                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <ChevronRight className="h-5 w-5" />
                            </button>
                        </div>
                    </div>

                    <div className="grid grid-cols-7 gap-1">
                        {dayHeaders.map((day) => (
                            <div key={day} className="text-center text-sm font-medium p-2">
                                {day}
                            </div>
                        ))}

                        {daysToShow.map((day, idx) => {
                            const isCurrentMonth = isSameMonth(day, currentDate);
                            const isSelected = selectedDate && isSameDay(day, selectedDate);
                            const hasException = exceptionsMap[format(day, "yyyy-MM-dd")];
                            const hasSchedule = schedules.some((schedule) => {
                                const dayName = format(day, "EEEE");

                                // For schedules where startDate equals endDate (single day schedules)
                                if (
                                    schedule.startDate && schedule.endDate &&
                                    isSameDay(
                                        new Date(schedule.startDate),
                                        new Date(schedule.endDate)
                                    )
                                ) {
                                    return schedule.startDate ? isSameDay(day, new Date(schedule.startDate)) : false;
                                }

                                // For regular recurring schedules (where endDate is end of year)
                                return (
                                    schedule.day === dayName &&
                                    schedule.timeRanges.length > 0 &&
                                    !(schedule.startDate && schedule.endDate &&
                                        isSameDay(
                                            new Date(schedule.startDate),
                                            new Date(schedule.endDate)
                                        ))
                                );
                            });
                            const shouldBeColored = hasSchedule || hasException;

                            return (
                                <div
                                    key={idx}
                                    className={`text-center p-2 ${!isCurrentMonth ? "text-gray-400" : ""
                                        }`}
                                >
                                    <button
                                        onClick={() => handleCalendarDayClick(day)}
                                        className={`
                      relative inline-flex items-center justify-center w-8 h-8
                      rounded-full transition-colors duration-200
                      ${isSelected
                                                ? "bg-primary-500 text-white hover:bg-primary-600"
                                                : shouldBeColored
                                                    ? "bg-primary-50 text-primary-600 hover:bg-primary-100 cursor-pointer"
                                                    : "hover:bg-primary-100 cursor-pointer"
                                            }
                      ${!isCurrentMonth
                                                ? "opacity-50"
                                                : ""
                                            }
                  `}
                                    >
                                        {format(day, "d")}
                                        {hasException && (
                                            <span className="absolute -top-1 -right-1 w-2 h-2 bg-yellow-400 rounded-full" />
                                        )}
                                    </button>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* Time Slots for Selected Day */}
            <div className="space-y-2">
                <div className="flex items-center justify-between">
                    <h3 className="font-medium">
                        {selectedDate
                            ? `Time Slots for ${format(selectedDate, "MMM d, yyyy")}`
                            : "Select a date to view or edit time slots"}
                    </h3>
                    {selectedDate && getCurrentSchedule()?.isException && (
                        <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded">
                            Custom Schedule
                        </span>
                    )}
                </div>

                {/* Edit Form */}
                {selectedDate && isEditing && (
                    <div className="flex flex-wrap items-end gap-4 mb-4">
                        <div className="space-y-1">
                            <label className="text-sm text-gray-500">Start Time</label>
                            <input
                                type="time"
                                value={currentInput.startTime}
                                onChange={(e) => handleTimeChange("startTime", e.target.value)}
                                className="px-3 py-1.5 rounded-md border border-gray-300 dark:border-gray-600 bg-transparent focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                            />
                        </div>
                        <div className="space-y-1">
                            <label className="text-sm text-gray-500">End Time</label>
                            <input
                                type="time"
                                value={currentInput.endTime}
                                onChange={(e) => {
                                    if (
                                        !currentInput.startTime ||
                                        e.target.value > currentInput.startTime
                                    ) {
                                        handleTimeChange("endTime", e.target.value);
                                    } else {
                                        handleTimeChange("endTime", "");
                                    }
                                }}
                                min={currentInput.startTime}
                                className="px-3 py-1.5 rounded-md border border-gray-300 dark:border-gray-600 bg-transparent focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 disabled:opacity-50"
                                disabled={!currentInput.startTime}
                            />
                        </div>
                        <button
                            onClick={() => {
                                const newTimeRanges = Array.isArray(currentTimeRanges)
                                    ? [...currentTimeRanges]
                                    : [];
                                if (editingSlotIndex !== null) {
                                    // Update existing slot
                                    newTimeRanges[editingSlotIndex] = {
                                        startTime: currentInput.startTime,
                                        endTime: currentInput.endTime,
                                        isAvailable: true,
                                    };
                                } else {
                                    // Add new slot
                                    newTimeRanges.push({
                                        startTime: currentInput.startTime,
                                        endTime: currentInput.endTime,
                                        isAvailable: true,
                                    });
                                }
                                setCurrentTimeRanges(
                                    newTimeRanges.sort((a, b) =>
                                        a.startTime.localeCompare(b.startTime)
                                    )
                                );
                                setHasUnsavedChanges(true);
                                setIsEditing(false);
                                setCurrentInput({ startTime: "08:00", endTime: "17:00" });
                                setEditingSlotIndex(null);
                            }}
                            disabled={!currentInput.startTime || !currentInput.endTime}
                            className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            {editingSlotIndex !== null ? "Update Slot" : "Add Slot"}
                        </button>
                        <button
                            onClick={() => {
                                setIsEditing(false);
                                setCurrentInput({ startTime: "08:00", endTime: "17:00" });
                            }}
                            className="flex items-center gap-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors dark:text-gray-300 dark:hover:bg-gray-300 dark:border-gray-500 dark:hover:text-gray-950"
                        >
                            <X className="h-4 w-4" />
                            Cancel
                        </button>
                    </div>
                )}

                {Array.isArray(currentTimeRanges) && currentTimeRanges.length > 0 ? (
                    <div className="space-y-2">
                        {currentTimeRanges.map((range, idx) => (
                            <div
                                key={idx}
                                className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-700 rounded-lg"
                            >
                                <span>
                                    {formatTime(range.startTime)} - {formatTime(range.endTime)}
                                </span>
                                {selectedDate && (
                                    <div className="flex space-x-2">
                                        <button
                                            onClick={() => handleEditSlot(idx, range)}
                                            className="p-1 text-blue-500 hover:text-blue-700"
                                        >
                                            <svg
                                                xmlns="http://www.w3.org/2000/svg"
                                                className="h-4 w-4"
                                                fill="none"
                                                viewBox="0 0 24 24"
                                                stroke="currentColor"
                                            >
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    strokeWidth={2}
                                                    d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002-2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                                                />
                                            </svg>
                                        </button>
                                        <button
                                            onClick={() => setIsDeleteModalOpen(true)}
                                            className="p-1 text-red-500 hover:text-red-700"
                                        >
                                            <X className="h-4 w-4" />
                                        </button>
                                        <DeleteModal onConfirm={() => handleDeleteSlot(idx)} isOpen={isDeleteModalOpen} title="Delete Slot" onClose={() => setIsDeleteModalOpen(false)} message='Are you sure you want to delete this Slot?' />

                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-gray-500 text-sm">No time slots available</p>
                )}

                {/* Add Time Slot Button */}
                {selectedDate &&
                    !isEditing &&
                    // getCurrentSchedule()?.timeRanges?.length > 0 &&
                    selectedDate >= startOfDay(new Date()) && (
                        <button
                            onClick={() => {
                                setIsEditing(true);
                                setCurrentInput({ startTime: "08:00", endTime: "17:00" });
                            }}
                            className="w-full flex items-center justify-center gap-2 px-4 py-2 mt-4 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors dark:text-gray-300 dark:hover:bg-gray-300 dark:border-gray-500 dark:hover:text-gray-950"
                        >
                            <Plus className="h-4 w-4" />
                            Add Time Slot
                        </button>
                    )}

                {/* Save All Changes Button */}
                {selectedDate && hasUnsavedChanges && (
                    <button
                        onClick={handleSaveAllChanges}
                        className="w-full flex items-center justify-center gap-2 px-4 py-2 mt-4 bg-green-500 text-white rounded-md hover:bg-green-600 transition-colors"
                    >
                        <Save className="h-4 w-4" />
                        Save Changes for {format(selectedDate, "MMM d")}
                    </button>
                )}
            </div>



        </div>
    );
};

export default ScheduleCalendarView;
