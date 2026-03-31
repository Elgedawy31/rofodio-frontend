import React, { useState } from "react";
import { Clock } from "lucide-react";
import Cookies from "js-cookie";
import axios from "axios";
import showToast from "@rofodio/utils/show-toast";
import DeleteModal from "@rofodio/ui/delete-modal";
export interface BookingType {
    _id: string;
    name: string;
    duration?: number; // Make duration optional
    description?: string;
    bufferTimeBefore?: number;
    bufferTimeAfter?: number;
    scheduleId?: string; // Make scheduleId optional
    isActive?: boolean; // Add isActive if needed
}

interface BookingTypeCardProps {
    bookingType: BookingType;
    onBookingChange?: (isActive: boolean) => void;
    onEdit?: (bookingType: BookingType) => void;
    onClone?: (bookingType: BookingType) => void;
    onDelete?: (id: string) => void;
}

const BookingTypeCard: React.FC<BookingTypeCardProps> = ({
    bookingType,
    onBookingChange = () => { },
    onEdit = () => { },
    onClone = () => { },
    onDelete = () => { },
}) => {
    const {
        name,
        duration = 15,
        bufferTimeBefore,
        bufferTimeAfter,
        isActive,
        description,
        scheduleId,
        _id,
    } = bookingType;

    const [isBookingOn, setIsBookingOn] = useState<boolean>(isActive || true);
    const [isUpdating, setIsUpdating] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);

    const formatDuration = (mins: number) => {
        return mins >= 60 ? `${mins / 60} hour` : `${mins} minutes`;
    };

    const toggleBooking = async () => {
        setIsUpdating(true);
        const token = Cookies.get("token");

        try {
            await axios.put(
                `${import.meta.env.VITE_API_BASE_URL
                }/appointments/booking-types/${_id}`,
                {
                    isActive: !isBookingOn,
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json",
                    },
                }
            );

            setIsBookingOn(!isBookingOn);
            onBookingChange(!isBookingOn);
        } catch (error) {
            showToast("Error updating booking type", "error");
            // Optionally add error feedback to user
        } finally {
            setIsUpdating(false);
        }
    };

    const handleClone = () => {
        onClone({
            _id,
            name,
            duration,
            scheduleId,
            description,
            bufferTimeBefore,
            bufferTimeAfter,
        });
    };

    const handleEdit = () => {
        onEdit({
            _id: _id,
            name,
            duration,
            scheduleId,
            description,
            bufferTimeBefore,
            bufferTimeAfter,
        });
    };

    const handleDelete = async () => {
        // Show confirmation dialog
        const token = Cookies.get("token");

        try {
            setIsDeleting(true);
            await axios.delete(
                `${import.meta.env.VITE_API_BASE_URL
                }/appointments/booking-types/${_id}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json",
                    },
                }
            );

            // Call the parent's onDelete callback to update the UI
            onDelete(_id);
        } catch (error) {
            showToast("Error deleting booking type", "error");
        } finally {
            setIsDeleting(false);
            setIsDeleteModalOpen(false);
        }
    };

    return (
        <div className="bg-blue-50/60 dark:bg-gray-900 flex flex-col rounded-lg shadow-md p-6 ">
            {/* Header */}
            <div className="mb-4 border-b dark:border-gray-500 pb-4 flex flex-col flex-grow">
                <h2 className="text-xl font-semibold mb-2">{name}</h2>

                {/* Booking Toggle */}
                <div className="flex items-center gap-2 mb-4">
                    <button
                        onClick={toggleBooking}
                        className="focus:outline-none"
                        aria-pressed={isBookingOn}
                        role="switch"
                        disabled={isUpdating}
                    >
                        <div
                            className={`w-12 h-6 rounded-full relative transition-colors duration-200 ease-in-out ${isBookingOn ? "bg-blue-600" : "bg-gray-300"
                                } ${isUpdating ? "opacity-50" : ""}`}
                        >
                            <div
                                className={`absolute w-5 h-5 rounded-full bg-white top-1/2 -translate-y-1/2 transition-transform duration-200 ease-in-out ${isBookingOn ? "translate-x-6" : "translate-x-0.5"
                                    }`}
                            ></div>
                        </div>
                    </button>
                    <span>
                        {isUpdating
                            ? "Updating..."
                            : `Booking is ${isBookingOn ? "ON" : "OFF"}`}
                    </span>
                </div>

                {/* Duration and Price */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Clock className="w-5 h-5" />
                        <span>{formatDuration(duration)}</span>
                    </div>
                </div>
            </div>

            {/* Description */}
            <div className="mb-6 text-gray-600 ">
                {description
                    ? description
                    : `Book a meeting with me for ${duration} minutes!`}
            </div>
            <div className="flex-grow"></div>

            {/* Actions */}
            <div className="flex justify-between">
                <button
                    onClick={() => setIsDeleteModalOpen(true)}
                    className="text-red-500 hover:text-red-600 rounded-md hover:bg-red-100 px-2 py-1"
                >
                    Delete
                </button>{" "}
                <button
                    onClick={handleClone}
                    className="text-blue-600 hover:text-blue-700 rounded-md hover:bg-blue-100 px-2 py-1"
                >
                    Clone
                </button>
                <button
                    onClick={handleEdit}
                    className="text-blue-600 hover:text-blue-700 rounded-md hover:bg-blue-100 px-2 py-1"
                >
                    Edit
                </button>
            </div>

            <DeleteModal status={isDeleting ? 'loading' : 'idle'} onConfirm={handleDelete} isOpen={isDeleteModalOpen} title="Delete Booking Type" onClose={() => setIsDeleteModalOpen(false)} message='Are you sure you want to delete this Booking Type?' />
        </div>
    );
};

export default BookingTypeCard;
