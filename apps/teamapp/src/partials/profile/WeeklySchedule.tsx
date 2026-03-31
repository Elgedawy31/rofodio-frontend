import React, { useEffect, useState } from "react";
import {
    Plus,
    Save,
    X,
    Clock,
    Calendar,
    ChevronDown,
    Copy,
} from "lucide-react";
import axios from "axios";
import Cookies from "js-cookie";

import ScheduleCalendarView from "./ScheduleCalendarView";
import BookingTypeCard from "./BookingTypeCard";
import CreateBookingTypeModal from "./CreateBookingTypeModal";
import showToast from "@rofodio/utils/show-toast";

interface TimeRange {
    startTime: string;
    endTime: string;
    isAvailable?: boolean;
    bookedDates?: string[];
    appointments?: any[];
}


interface Schedule {
    day: string;
    timeRanges: TimeRange[];
    currentInput: {
        startTime: string;
        endTime: string;
    };
    isEditing: boolean;
    needsSync: boolean;
}
interface ProcessedSchedule {
    id?: string;
    dayOfWeek: string;
    date: string;
    type: string;
    timeRanges: TimeRange[];
}


interface ApiSchedule {
    id: string;
    userId: string;
    dayName: string;
    dayOfWeek: number;
    isActive: boolean;
    startDate: string;
    endDate: string;
    timezone: string;
    appointments: any[];
    exceptions: any[];
    timeRanges: TimeRange[];
}

interface BookingType {
    _id: string;
    name: string;
    duration?: number; // Make duration optional
    description?: string;
    bufferTimeBefore?: number;
    bufferTimeAfter?: number;
    scheduleId?: string; // Make scheduleId optional
    isActive?: boolean; // Add isActive if needed
}

interface Exception {
    id: string;
    date: string;
    dayName: string;
    type: string;
    timeRanges: TimeRange[];
    scheduleId: string;
}




const WeeklySchedule: React.FC = () => {
    const dayOfWeek = [
        "Sunday",
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
    ];
    const [isCopied, setIsCopied] = useState<boolean>(false);
    const [exceptions, setExceptions] = useState<Exception[]>([]);
    const [expandedDay, setExpandedDay] = useState<string | null>(null);
    const [editingSlot, setEditingSlot] = useState<{
        dayIndex: number | null;
        slotIndex: number | null;
    }>({
        dayIndex: null,
        slotIndex: null,
    });
    const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
    const [combinedArray, setCombinedArray] = useState<ProcessedSchedule[]>([]);
    const [bookingTypes, setBookingTypes] = useState<BookingType[]>([]);
    const [getBookingTypesLoading, setGetBookingTypesLoading] = useState(false)
    const [modalMode, setModalMode] = useState<"create" | "edit" | "clone">(
        "create"
    );
    const [selectedBookingType, setSelectedBookingType] =
        useState<BookingType | null>(null);
    const [originalTimeRange, setOriginalTimeRange] = useState<TimeRange | null>(
        null
    );
    const [deletedTimeRanges, setDeletedTimeRanges] = useState<TimeRange[]>([]);
    const [schedules, setSchedules] = useState<Schedule[]>(
        dayOfWeek.map((day) => ({
            day,
            timeRanges: [],
            currentInput: {
                startTime: "08:00",
                endTime: "17:00",
            },
            isEditing: false,
            needsSync: false,
        }))
    );


    const handleTimeChange = (
        dayIndex: number,
        field: keyof TimeRange,
        value: string
    ) => {
        setSchedules((prev) => {
            const newSchedules = [...prev];
            const schedule = { ...newSchedules[dayIndex] };
            schedule.currentInput = { ...schedule.currentInput, [field]: value };

            if (
                field === "startTime" &&
                schedule.currentInput.endTime &&
                value > schedule.currentInput.endTime
            ) {
                schedule.currentInput.startTime = "";
            }

            if (
                field === "endTime" &&
                schedule.currentInput.startTime &&
                value < schedule.currentInput.startTime
            ) {
                schedule.currentInput.endTime = "";
            }

            newSchedules[dayIndex] = schedule;
            return newSchedules;
        });
    };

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

    const handleSaveTimeSlot = async (dayIndex: number) => {
        setSchedules((prev) => {
            const newSchedules = [...prev];
            const schedule = { ...newSchedules[dayIndex] };
            const newTimeRanges = [...schedule.timeRanges];
            if (editingSlot.dayIndex === dayIndex && editingSlot.slotIndex !== null) {
                newTimeRanges[editingSlot.slotIndex] = {
                    startTime: schedule.currentInput.startTime,
                    endTime: schedule.currentInput.endTime,
                    isAvailable: true,
                };
            } else {
                newTimeRanges.push({
                    startTime: schedule.currentInput.startTime,
                    endTime: schedule.currentInput.endTime,
                    isAvailable: true,
                });
            }

            schedule.timeRanges = newTimeRanges.sort((a, b) =>
                a.startTime.localeCompare(b.startTime)
            );
            schedule.needsSync = true;
            schedule.currentInput = { startTime: "08:00", endTime: "17:00" };
            schedule.isEditing = false;
            newSchedules[dayIndex] = schedule;
            return newSchedules;
        });

        setEditingSlot({ dayIndex: null, slotIndex: null });
    };

    const toggleEditing = (dayIndex: number) => {
        setSchedules((prev) => {
            const newSchedules = [...prev];
            newSchedules.forEach((schedule, idx) => {
                if (idx === dayIndex) {
                    schedule.isEditing = true;
                } else {
                    schedule.isEditing = false;
                }
            });
            return newSchedules;
        });
    };

    const removeTimeRange = (dayIndex: number, rangeIndex: number) => {
        if (window.confirm("Are you sure you want to remove this time slot?")) {
            const oldDaySchedule = schedules[dayIndex];
            setSchedules((prev) => {
                const newSchedules = [...prev];
                const schedule = { ...newSchedules[dayIndex] };
                const deletedTimeRange = oldDaySchedule.timeRanges[rangeIndex];

                schedule.timeRanges = schedule.timeRanges.filter(
                    (_, index) => index !== rangeIndex
                );
                schedule.needsSync = true;
                newSchedules[dayIndex] = schedule;

                setDeletedTimeRanges((prev) => [...prev, deletedTimeRange]);

                return newSchedules;
            });
        }
    };

    const handleCreateBookingType = async () => {
        try {
            await fetchBookingTypes();
            setIsModalOpen(false);
            setModalMode("create");
            setSelectedBookingType(null);
        } catch (error) {
            showToast("Error handling booking type", "error");
        }
    };

    const fetchBookingTypes = async () => {
        const token = Cookies.get("token");
        try {
            setGetBookingTypesLoading(true)
            const response = await axios.get(
                `${import.meta.env.VITE_API_BASE_URL}/appointments/booking-types`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json",
                    },
                }
            );

            if (response.data?.data) {
                setBookingTypes(response.data.data);
            }
        } catch (error) {
            showToast("Error fetching booking types", "error");
        } finally {
            setGetBookingTypesLoading(false)
        }
    };

    const handleSaveDay = async (dayIndex: number) => {
        const token = Cookies.get("token");
        try {
            const response = await axios.get(
                `${import.meta.env.VITE_API_BASE_URL}/recurring-schedule/user`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json",
                    },
                }
            );

            const scheduleIds = new Map<string, string>();
            if (response.data?.data?.schedules) {
                response.data.data.schedules.forEach((schedule: { dayOfWeek: string; id: string }) => {
                    scheduleIds.set(schedule.dayOfWeek, schedule.id);
                });
            }

            if (schedules[dayIndex].timeRanges.length === 0) {
                const apiSchedules = response.data?.data?.schedules || [];
                const existingSchedule: { id: string; dayOfWeek: number } | undefined = apiSchedules.find(
                    (schedule: { dayOfWeek: number }) => schedule.dayOfWeek === dayIndex
                );
                const existingScheduleId = existingSchedule?.id;

                if (existingScheduleId) {
                    try {
                        await axios.delete(
                            `${import.meta.env.VITE_API_BASE_URL
                            }/recurring-schedule/${existingScheduleId}`,
                            {
                                headers: {
                                    Authorization: `Bearer ${token}`,
                                    "Content-Type": "application/json",
                                },
                            }
                        );

                        setSchedules((prev) => {
                            const newSchedules = [...prev];
                            newSchedules[dayIndex] = {
                                ...newSchedules[dayIndex],
                                needsSync: false,
                            };
                            return newSchedules;
                        });

                        await fetchSchedule();
                        return;
                    } catch (error) {
                        showToast("Error deleting schedule", "error");
                    }
                }
            }

            const timeRanges = schedules[dayIndex].timeRanges.map((range) => ({
                startTime: range.startTime,
                endTime: range.endTime,
                isAvailable: true,
            }));

            const existingScheduleId = scheduleIds.get(dayIndex.toString());

            let existingTimeRanges: TimeRange[] = [];
            if (existingScheduleId && response.data?.data?.schedules) {
                const existingSchedule: {
                    id: string;
                    dayOfWeek: number;
                    timeRanges: TimeRange[];
                } | undefined = response.data.data.schedules.find(
                    (schedule: { id: string }) => schedule.id === existingScheduleId
                );
                if (existingSchedule?.timeRanges) {
                    existingTimeRanges = existingSchedule.timeRanges;
                }
            }

            let finalTimeRanges: TimeRange[];
            if (originalTimeRange) {
                const finalTimeRangesStep1 = existingTimeRanges.filter(
                    (range) =>
                        !(
                            range.startTime === originalTimeRange.startTime &&
                            range.endTime === originalTimeRange.endTime
                        )
                );

                const combinedTimeRanges = [...finalTimeRangesStep1, ...timeRanges];
                finalTimeRanges = combinedTimeRanges
                    .reduce((acc: TimeRange[], current: TimeRange) => {
                        const isDuplicate = acc.some(
                            (item) =>
                                item.startTime === current.startTime &&
                                item.endTime === current.endTime
                        );
                        if (!isDuplicate) {
                            acc.push(current);
                        }
                        return acc;
                    }, [])
                    .sort((a, b) => a.startTime.localeCompare(b.startTime));

                setOriginalTimeRange(null);
            } else {
                if (deletedTimeRanges.length > 0) {
                    const combinedTimeRanges = [...existingTimeRanges, ...timeRanges];
                    const uniqueTimeRanges = combinedTimeRanges
                        .reduce((acc: TimeRange[], current: TimeRange) => {
                            const isDuplicate = acc.some(
                                (item) =>
                                    item.startTime === current.startTime &&
                                    item.endTime === current.endTime
                            );
                            if (!isDuplicate) {
                                acc.push(current);
                            }
                            return acc;
                        }, [])
                        .sort((a, b) => a.startTime.localeCompare(b.startTime));

                    finalTimeRanges = uniqueTimeRanges.filter(
                        (range) =>
                            !deletedTimeRanges.some(
                                (deletedRange) =>
                                    deletedRange.startTime === range.startTime &&
                                    deletedRange.endTime === range.endTime
                            )
                    );
                } else {
                    const combinedTimeRanges = [...existingTimeRanges, ...timeRanges];
                    finalTimeRanges = combinedTimeRanges
                        .reduce((acc: TimeRange[], current: TimeRange) => {
                            const isDuplicate = acc.some(
                                (item) =>
                                    item.startTime === current.startTime &&
                                    item.endTime === current.endTime
                            );
                            if (!isDuplicate) {
                                acc.push(current);
                            }
                            return acc;
                        }, [])
                        .sort((a, b) => a.startTime.localeCompare(b.startTime));
                }
                setDeletedTimeRanges([]);
            }

            const dayData = {
                dayOfWeek: dayIndex,
                timeRanges: finalTimeRanges,
                timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
            };

            if (existingScheduleId) {
                await axios.put(
                    `${import.meta.env.VITE_API_BASE_URL
                    }/recurring-schedule/${existingScheduleId}`,
                    dayData,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                            "Content-Type": "application/json",
                        },
                    }
                );
            } else {
                await axios.post(
                    `${import.meta.env.VITE_API_BASE_URL}/recurring-schedule`,
                    dayData,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                            "Content-Type": "application/json",
                        },
                    }
                );
            }

            setSchedules((prev) => {
                const newSchedules = [...prev];
                newSchedules[dayIndex] = {
                    ...newSchedules[dayIndex],
                    needsSync: false,
                };
                return newSchedules;
            });

            await fetchSchedule();
        } catch (error) {
            showToast("Error saving schedule", "error");
        }
    };

    const fetchSchedule = async () => {
        const token = Cookies.get("token");
        try {
            const response = await axios.get(
                `${import.meta.env.VITE_API_BASE_URL}/recurring-schedule/user`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json",
                    },
                }
            );

            if (response.data?.data) {
                const { schedules: apiSchedules, exceptions } = response.data.data;
                const recurringSchedules = apiSchedules.filter(
                    (schedule: ApiSchedule) => schedule.startDate !== schedule.endDate
                );

                const singleDaySchedules = apiSchedules.filter(
                    (schedule: ApiSchedule) => schedule.startDate === schedule.endDate
                );

                const processedSchedules: ProcessedSchedule[] = [];
                const newScheduleIds = Array(7).fill(null);

                setSchedules((prev) => {
                    const newSchedules = [...prev];
                    recurringSchedules.forEach((schedule: ApiSchedule) => {
                        newScheduleIds[schedule.dayOfWeek] = schedule.id;
                        newSchedules[schedule.dayOfWeek] = {
                            ...newSchedules[schedule.dayOfWeek],
                            timeRanges: schedule.timeRanges.sort(
                                (a: TimeRange, b: TimeRange) =>
                                    a.startTime.localeCompare(b.startTime)
                            ),
                            isEditing: false,
                            needsSync: false,
                            currentInput: { startTime: "", endTime: "" },
                        };
                    });
                    return newSchedules;
                });

                const singleDayExceptions = singleDaySchedules.map((schedule: ApiSchedule) => ({
                    id: schedule.id,
                    date: schedule.startDate,
                    dayName: schedule.dayName,
                    type: "modify",
                    timeRanges: schedule.timeRanges,
                    scheduleId: schedule.id,
                }));

                singleDaySchedules.forEach((schedule: ApiSchedule) => {
                    processedSchedules.push({
                        id: schedule.id,
                        dayOfWeek: schedule.dayName,
                        date: schedule.startDate,
                        type: "specific",
                        timeRanges: schedule.timeRanges,
                    });
                });

                if (exceptions) {
                    exceptions.forEach((exception: Exception) => {
                        processedSchedules.push({
                            id: exception.id,
                            dayOfWeek: exception.dayName,
                            date: exception.date,
                            type: "specific",
                            timeRanges: exception.timeRanges,
                        });
                    });
                }

                setExceptions([...singleDayExceptions, ...(exceptions || [])]);
                setCombinedArray(processedSchedules);
            }
        } catch (error) {
            showToast("Error fetching schedule", "error");
        }
    };

    const handleEditClick = (
        dayIndex: number,
        slotIndex: number,
        timeRange: TimeRange
    ) => {
        setOriginalTimeRange({
            startTime: timeRange.startTime,
            endTime: timeRange.endTime,
        });
        setSchedules((prev) => {
            const newSchedules = [...prev];
            newSchedules[dayIndex] = {
                ...newSchedules[dayIndex],
                isEditing: true,
                currentInput: {
                    startTime: timeRange.startTime,
                    endTime: timeRange.endTime,
                },
            };
            return newSchedules;
        });
        setEditingSlot({ dayIndex, slotIndex });
    };

    useEffect(() => {
        fetchSchedule();
        fetchBookingTypes();
    }, []);

    const handleEditBookingType = (bookingType: BookingType) => {
        setSelectedBookingType(bookingType);
        setModalMode("edit");
        setIsModalOpen(true);
    };

    const handleCloneBookingType = (bookingType: BookingType) => {
        setSelectedBookingType(bookingType);
        setModalMode("clone");
        setIsModalOpen(true);
    };

    return (
        <div className="relative px-4 w-full">
            <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg p-6 w-[95%] md:w-[90%] lg:w-[85%] mx-auto">
                {/* header section */}
                <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex justify-between flex-wrap sm:flex-nowrap">
                    <div>
                        <div className="flex items-center gap-2 mb-2">
                            <Calendar className="h-6 w-6 text-primary-500" />
                            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                                Weekly Schedule
                            </h2>
                        </div>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                            Set your available time slots for each day of the week.
                        </p>
                    </div>
                    <button
                        onClick={() => {
                            const user = JSON.parse(localStorage.getItem("user") || "{}");
                            const bookingLink = `${window.location.origin}/teamApp/booking/${user.id}`;
                            navigator.clipboard.writeText(bookingLink);
                            setIsCopied(true);
                            setTimeout(() => setIsCopied(false), 2000);
                        }}
                        className={`mt-2 flex items-center gap-2 px-3 py-1.5 text-sm ${isCopied
                            ? "bg-green-500 hover:bg-green-600"
                            : "bg-primary-500 hover:bg-primary-600"
                            } text-white rounded-md transition-colors`}
                    >
                        <Copy className="h-4 w-4" />
                        {isCopied ? "Copied!" : "Copy Booking Link"}
                    </button>
                </div>

                <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Left side - Original content */}
                    <div className="space-y-4">
                        {/* header */}
                        <div className="space-y-4 flex flex-col justify-center items-center border dark:border-gray-500 rounded-xl px-4 py-5">
                            <h3 className="text-2xl font-semibold text-center text-gray-900 dark:text-gray-100">
                                Weekly
                            </h3>
                            <p>
                                Select if you're available one or more times during the week,
                                every week.
                            </p>
                        </div>

                        {schedules.map((schedule, dayIndex) => (
                            <div
                                key={schedule.day}
                                className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden"
                            >
                                <button
                                    onClick={() =>
                                        setExpandedDay(
                                            expandedDay === schedule.day ? null : schedule.day
                                        )
                                    }
                                    className="w-full px-4 py-3 flex items-center justify-between bg-gray-50 dark:bg-gray-900 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                                >
                                    <div className="flex items-center gap-4">
                                        <span className="font-medium text-gray-900 dark:text-white">
                                            {schedule.day}
                                        </span>
                                        {schedule.timeRanges.length > 0 && (
                                            <span className="px-2 py-1 text-xs font-medium bg-primary-100 text-primary-800 dark:bg-primary-900 dark:text-primary-100 rounded-full">
                                                {schedule.timeRanges.length}{" "}
                                                {schedule.timeRanges.length === 1 ? "slot" : "slots"}
                                            </span>
                                        )}
                                    </div>
                                    <ChevronDown
                                        className={`h-5 w-5 text-gray-500 transition-transform duration-200 ${expandedDay === schedule.day ? "transform rotate-180" : ""
                                            }`}
                                    />
                                </button>

                                {expandedDay === schedule.day && (
                                    <div className="p-4 space-y-4">
                                        {/* Time Slots */}
                                        {schedule.timeRanges.length > 0 && (
                                            <div className="space-y-2">
                                                {schedule.timeRanges.map((range, rangeIndex) => (
                                                    <div
                                                        key={rangeIndex}
                                                        className="group flex items-center justify-between bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg px-4 py-2 transition-colors"
                                                    >
                                                        <div className="flex items-center gap-2">
                                                            <Clock className="h-4 w-4 text-gray-500 dark:text-gray-400" />
                                                            <span className="text-gray-700 dark:text-gray-200">
                                                                {formatTime(range.startTime)} -{" "}
                                                                {formatTime(range.endTime)}
                                                            </span>
                                                        </div>
                                                        <div className="flex items-center gap-2">
                                                            <button
                                                                onClick={() =>
                                                                    handleEditClick(dayIndex, rangeIndex, range)
                                                                }
                                                                className="p-1 opacity-0 group-hover:opacity-100 transition-opacity text-blue-500 hover:text-blue-700"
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
                                                                        d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                                                                    />
                                                                </svg>
                                                            </button>
                                                            <button
                                                                onClick={() =>
                                                                    removeTimeRange(dayIndex, rangeIndex)
                                                                }
                                                                className="p-1 opacity-0 group-hover:opacity-100 transition-opacity text-red-500 hover:text-red-700"
                                                            >
                                                                <X className="h-4 w-4" />
                                                            </button>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}

                                        {/* Add Time Slot Form */}
                                        {schedule.isEditing ? (
                                            <div className="flex flex-wrap items-end gap-4">
                                                <div className="space-y-1">
                                                    <label className="text-sm text-gray-500">
                                                        Start Time
                                                    </label>
                                                    <input
                                                        type="time"
                                                        value={schedule.currentInput.startTime}
                                                        onChange={(e) =>
                                                            handleTimeChange(
                                                                dayIndex,
                                                                "startTime",
                                                                e.target.value
                                                            )
                                                        }
                                                        className="px-3 py-1.5 rounded-md border border-gray-300 dark:border-gray-600 bg-transparent focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                                                    />
                                                </div>
                                                <div className="space-y-1">
                                                    <label className="text-sm text-gray-500">
                                                        End Time
                                                    </label>
                                                    <input
                                                        type="time"
                                                        value={schedule.currentInput.endTime}
                                                        onChange={(e) =>
                                                            handleTimeChange(
                                                                dayIndex,
                                                                "endTime",
                                                                e.target.value
                                                            )
                                                        }
                                                        min={schedule.currentInput.startTime}
                                                        className="px-3 py-1.5 rounded-md border border-gray-300 dark:border-gray-600 bg-transparent focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 disabled:opacity-50"
                                                        disabled={!schedule.currentInput.startTime}
                                                    />
                                                </div>
                                                <button
                                                    onClick={() => handleSaveTimeSlot(dayIndex)}
                                                    disabled={
                                                        !schedule.currentInput.startTime ||
                                                        !schedule.currentInput.endTime
                                                    }
                                                    className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                                >
                                                    <Save className="h-4 w-4" />
                                                    Add Slot
                                                </button>
                                                <button
                                                    onClick={() => {
                                                        setSchedules((prev) => {
                                                            const newSchedules = [...prev];
                                                            newSchedules[dayIndex] = {
                                                                ...newSchedules[dayIndex],
                                                                isEditing: false,
                                                                currentInput: {
                                                                    startTime: "08:00",
                                                                    endTime: "17:00",
                                                                },
                                                            };
                                                            return newSchedules;
                                                        });
                                                    }}
                                                    className="flex items-center gap-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors dark:text-gray-300 dark:hover:bg-gray-300 dark:border-gray-500 dark:hover:text-gray-950"
                                                >
                                                    <X className="h-4 w-4" />
                                                    Cancel
                                                </button>
                                            </div>
                                        ) : (
                                            <button
                                                onClick={() => toggleEditing(dayIndex)}
                                                className="w-full flex items-center justify-center gap-2 px-4 py-2 border border-gray-300 text-gray-700  rounded-md hover:bg-gray-50 transition-colors dark:text-gray-300 dark:hover:bg-gray-300 dark:border-gray-500 dark:hover:text-gray-950"
                                            >
                                                <Plus className="h-4 w-4" />
                                                Add Time Slot
                                            </button>
                                        )}

                                        {/* Save Changes Button */}
                                        {schedule.needsSync && (
                                            <div className="pt-4">
                                                <button
                                                    onClick={() => handleSaveDay(dayIndex)}
                                                    className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600 transition-colors"
                                                >
                                                    <Save className="h-4 w-4" />
                                                    Save Changes for {schedule.day}
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>

                    <ScheduleCalendarView
                        schedules={schedules}
                        exceptions={exceptions}
                        onEditSlot={(
                            day: string,
                            slotIndex: number,
                            timeRange: TimeRange
                        ) => {
                            const dayIndex = schedules.findIndex((s) => s.day === day);
                            handleEditClick(dayIndex, slotIndex, timeRange);
                        }}
                        onDeleteSlot={(day: string, rangeIndex: number) => {
                            const dayIndex = schedules.findIndex((s) => s.day === day);
                            removeTimeRange(dayIndex, rangeIndex);
                        }}
                        onUpdateExceptions={fetchSchedule}
                    />
                </div>

                {/* types */}

                <div>
                    {/* types header */}
                    <div className="p-6 border rounded-xl border-gray-200 dark:border-gray-700 flex justify-between flex-wrap sm:flex-nowrap mx-6">
                        <h3 className="text-2xl font-semibold text-center text-gray-900 dark:text-gray-100">
                            Booking types
                        </h3>
                        <button
                            className="border border-primary-500 hover:bg-primary-600 hover:text-gray-100 p-3 rounded-lg"
                            onClick={() => setIsModalOpen(true)}
                        >
                            + Create new booking type
                        </button>
                    </div>

                    {/* cards */}
                    <div
                        className={`m-6 grid overflow-y-auto custom-scrollbar ${bookingTypes.length < 3
                            ? `grid-cols-${bookingTypes.length} `
                            : "grid-cols-2 xl:grid-cols-3"
                            }  gap-5`}
                        style={{ maxHeight: "calc(100vh - 560px)" }}
                    >
                        {getBookingTypesLoading ? <div className="flex items-center justify-center min-h-10">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500"></div>
                        </div> : <>
                            {bookingTypes.map((bookingType) => (
                                <BookingTypeCard
                                    key={bookingType._id}
                                    bookingType={bookingType}
                                    onEdit={handleEditBookingType}
                                    onClone={handleCloneBookingType}
                                    onDelete={async (deletedId) => {
                                        setBookingTypes((prev) =>
                                            prev.filter((type) => type._id !== deletedId)
                                        );
                                    }}
                                />
                            ))}</>}
                    </div>
                </div>
                <CreateBookingTypeModal
                    isOpen={isModalOpen}
                    onClose={() => {
                        setIsModalOpen(false);
                        setSelectedBookingType(null);
                        setModalMode("create");
                    }}
                    onSubmit={handleCreateBookingType}
                    schedules={combinedArray}
                    mode={modalMode}
                    initialData={
                        selectedBookingType
                            ? {
                                ...selectedBookingType,
                                duration: selectedBookingType.duration ?? 0,
                                description: selectedBookingType.description ?? "",
                            }
                            : null
                    }
                />
            </div>
        </div>
    );
};

export default WeeklySchedule;
