import React, { useState } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import { Trash2, Loader2, BellRing } from "lucide-react";
import showToast from "@rofodio/utils/show-toast";

const DeleteNotifications = () => {
    const adminDuration = localStorage.getItem("notificationDeleteDuration");
    const [duration, setDuration] = useState<string>(adminDuration || "1_month");
    const [isDeleting, setIsDeleting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const deleteNotifications = async (duration: string) => {
        const apiUrl = `${import.meta.env.VITE_API_BASE_URL
            }/notifications?duration=${duration}`;
        const token = Cookies.get("token");

        try {
            const response = await axios.delete(apiUrl, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json",
                },
            });

            if (response.status == 200) {
                localStorage.setItem("notificationDeleteDuration", duration);
            }
            return response.data;
        } catch (error) {
            showToast("Error deleting notifications", "error");
            throw error;
        }
    };

    const handleDelete = async () => {
        setIsDeleting(true);
        setError(null);

        try {
            await deleteNotifications(duration);
        } catch {
            showToast("Error deleting notifications", "error");
        } finally {
            setIsDeleting(false);
        }
    };

    return (
        <div className="relative px-4 w-full">
            <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg w-[95%] md:w-[90%] lg:w-[85%] mx-auto p-6">
                <div className="flex items-center gap-2 mb-2">
                    <BellRing className="h-6 w-6 text-primary-500" />
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 ">
                        Delete Notifications
                    </h2>
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                    Select a duration to delete notifications older than the specified
                    time.
                </p>

                <div className="space-y-4">
                    <div>
                        <label
                            htmlFor="duration"
                            className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                        >
                            Select Duration:
                        </label>
                        <div className=" flex justify-between">
                            <select
                                id="duration"
                                value={duration}
                                onChange={(e) => setDuration(e.target.value)}
                                className="w-2/3 bg-transparent border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            >
                                <option className="dark:bg-gray-800" value="1_month">
                                    Older than 1 month
                                </option>
                                <option className="dark:bg-gray-800" value="3_months">
                                    Older than 3 months
                                </option>
                                <option className="dark:bg-gray-800" value="6_months">
                                    Older than 6 months
                                </option>
                                <option className="dark:bg-gray-800" value="1_year">
                                    Older than 1 year
                                </option>
                                <option className="dark:bg-gray-800" value="immediate">
                                    All notifications
                                </option>
                            </select>
                            <button
                                onClick={handleDelete}
                                disabled={isDeleting}
                                className="w-48 flex items-center justify-center px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {isDeleting ? (
                                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                                ) : (
                                    <Trash2 className="w-4 h-4 mr-2" />
                                )}
                                {isDeleting ? "Deleting..." : "Delete Notifications"}
                            </button>
                        </div>
                    </div>

                    {error && (
                        <p className="text-sm text-red-600 dark:text-red-400 mt-2">
                            {error}
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default DeleteNotifications;
