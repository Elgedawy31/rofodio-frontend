import React, { useState, useEffect, useRef } from "react";
import { X, Clock, AlignLeft } from "lucide-react";
import axios from "axios";
import Cookies from "js-cookie";
import showToast from "@rofodio/utils/show-toast";

interface CreateBookingTypeModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (formData: FormData) => Promise<void>;
    schedules: any[]; // Adjust the type as needed
    mode: "create" | "edit" | "clone";
    initialData?: {
        name: string;
        duration: number;
        description: string;
        bufferTimeBefore?: number;
        bufferTimeAfter?: number;
        _id?: string;
    } | null;
}

interface FormData {
    name: string;
    duration: number;
    description: string;
    bufferTimeBefore: number;
    bufferTimeAfter: number;
}

interface BookingTypeResponse {
    data: any;
}

const CreateBookingTypeModal: React.FC<CreateBookingTypeModalProps> = ({
    isOpen,
    onClose,
    onSubmit,
    mode = "create",
    initialData = null,
}) => {
    const [formData, setFormData] = useState({
        name: "30 minutes meeting",
        duration: 30,
        description: "",
        bufferTimeBefore: 0,
        bufferTimeAfter: 0,
    });

    const modalRef = useRef<HTMLDivElement>(null);
    const [loading, setLoading] = useState(false)

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (
                modalRef.current &&
                !modalRef.current.contains(event.target as Node)
            ) {
                onClose();
            }
        };

        if (isOpen) {
            document.addEventListener("mousedown", handleClickOutside);
        }

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [isOpen, onClose]);

    useEffect(() => {
        if (isOpen && initialData) {
            setFormData({
                name: initialData.name,
                duration: initialData.duration,
                // scheduleId: initialData.scheduleId,
                description: initialData.description,
                bufferTimeBefore: initialData.bufferTimeBefore || 0,
                bufferTimeAfter: initialData.bufferTimeAfter || 0,
            });
        } else if (!isOpen) {
            setFormData({
                name: "30 minutes meeting",
                duration: 30,
                // scheduleId: '',
                description: "",
                bufferTimeBefore: 0,
                bufferTimeAfter: 0,
            });
        }
    }, [isOpen, initialData]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData((prev: FormData) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSubmit: React.FormEventHandler<HTMLFormElement> = async (e) => {
        e.preventDefault();

        try {
            setLoading(true)
            const token = Cookies.get("token");
            const endpoint =
                mode === "edit"
                    ? `${import.meta.env.VITE_API_BASE_URL
                    }/appointments/booking-types/${initialData?._id}`
                    : `${import.meta.env.VITE_API_BASE_URL}/appointments/booking-types`;
            const method: "put" | "post" = mode === "edit" ? "put" : "post";
            const response: BookingTypeResponse = await axios[method](
                endpoint,
                {
                    name: formData.name,
                    duration: parseInt(formData.duration.toString()),
                    description: formData.description,
                    bufferTimeBefore: parseInt(formData.bufferTimeBefore.toString()),
                    bufferTimeAfter: parseInt(formData.bufferTimeAfter.toString()),
                    location: "google_meet",
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json",
                    },
                }
            );

            if (response.data) {
                onSubmit(response.data);
                onClose();
            }
        } catch (error) {
            showToast("Error saving booking type", "error");
        } finally {
            setLoading(false)
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div
                ref={modalRef}
                className="bg-white dark:bg-gray-800 rounded-lg w-full max-w-lg shadow-xl"
            >
                {/* Header */}
                <div className="flex justify-between items-center p-6 border-b border-gray-200 dark:border-gray-700">
                    <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
                        {mode === "edit"
                            ? "Edit"
                            : mode === "clone"
                                ? "Clone"
                                : "Create New"}{" "}
                        Booking Type
                    </h2>
                    <button
                        onClick={onClose}
                        className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
                    >
                        <X className="h-6 w-6" />
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="p-6 space-y-6">
                    {/* Meeting Name */}
                    <div className="space-y-2">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                            Meeting Name
                        </label>
                        <input
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleInputChange}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 bg-white dark:bg-gray-700"
                            required
                        />
                    </div>

                    {/* Duration */}
                    <div className="space-y-2">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                            Duration (minutes)
                        </label>
                        <div className="flex items-center">
                            <Clock className="h-5 w-5 text-gray-400 mr-2" />
                            <input
                                type="number"
                                name="duration"
                                min="1"
                                value={formData.duration}
                                onChange={handleInputChange}
                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 bg-white dark:bg-gray-700"
                                required
                            />
                        </div>
                    </div>

                    {/* Description */}
                    <div className="space-y-2">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                            Description
                        </label>
                        <div className="flex items-start">
                            <AlignLeft className="h-5 w-5 text-gray-400 mr-2 mt-2" />
                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleInputChange}
                                rows={3}
                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 bg-white dark:bg-gray-700"
                            />
                        </div>
                    </div>

                    {/* Submit Button */}
                    <div className="flex justify-end pt-4">
                        <button
                            disabled={loading}
                            type="submit"
                            className="px-4 py-2 bg-primary-500 text-white rounded-md hover:bg-primary-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                        >
                            {loading ? 'Loading ...' : <>
                                {mode === 'clone' ? 'Clone' : mode === 'edit' ? 'Edit' : 'Create'} Booking Type</>}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CreateBookingTypeModal;
