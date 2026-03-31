import React, { useState } from "react";
import {
  Settings,
  Lock,
  Globe,
  Calendar,
  Clock,
  PlayCircle,
} from "lucide-react";
import { useMeetingRoom } from "../../context/MeetingRoomContext";
import { useSelector } from "react-redux";
import { RootState } from "@/store/Store";
import { Meet } from "@rofodio/types/meeting";

interface MeetingCardProps {
  meeting: Meet;
  isScheduled: boolean;
  openInviteModal: (meetingId: string) => void;
  isSettingsOpen: string;
  setIsSettingsOpen: React.Dispatch<React.SetStateAction<string>>;
  setCurrentMeetingId: React.Dispatch<React.SetStateAction<string | null>>;
  isActive: boolean;
  showToast: (message: string, type: string) => void;
  id: string;
}

export default function MeetingCard({
  meeting,
  isScheduled,
  openInviteModal,
  isSettingsOpen,
  setIsSettingsOpen,
  setCurrentMeetingId,
  isActive,
  showToast,
  id,
}: MeetingCardProps) {
  const { deleteMeeting } = useMeetingRoom();
  const { user: signedUser } = useSelector((state: RootState) => state.auth);
  const [isDeletingMeeting, setIsDeletingMeeting] = useState(false);

  const handleDeleteMeeting = async () => {
    if (isDeletingMeeting) return;
    
    try {
      setIsDeletingMeeting(true);
      await deleteMeeting(meeting.id);
      setIsSettingsOpen("");
      showToast("Meeting deleted successfully", "success");
    } catch (error) {
      showToast("Failed to delete meeting", "error");
    } finally {
      setIsDeletingMeeting(false);
    }
  };

  const formatScheduledTime = (time: string) => {
    if (!time) return null;
    const date = new Date(time);
    return date.toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div
      key={id}
      className="group bg-white dark:bg-gray-800 rounded-xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden w-full mx-auto border border-gray-200 dark:border-gray-700"
    >
      {/* Status Banner */}
      <div
        className={`px-4 py-2 text-white text-sm font-medium ${isScheduled ? "bg-primary-600" : "bg-green-600"
          } flex items-center gap-2`}
      >
        {isScheduled ? (
          <>
            <Clock size={16} />
            <span>Scheduled Meeting</span>
          </>
        ) : (
          <>
            <PlayCircle size={16} />
            <span>Active Meeting</span>
          </>
        )}
      </div>

      {/* Host Info */}
      <div className="p-6 border-b dark:border-gray-700">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="relative">
              {meeting.createdBy?.avatar ? (
                <img
                  className="w-12 h-12 rounded-full border-2 border-white shadow-md"
                  src={meeting.createdBy.avatar}
                  alt={`${meeting.createdBy.name.first} ${meeting.createdBy.name.last}`}
                />
              ) : (
                <div className="w-12 h-12 capitalize rounded-full border-2 border-white shadow-md flex items-center justify-center bg-primary-500 text-white text-lg">
                  {meeting.createdBy.name.first[0]}
                  {meeting.createdBy.name.last[0]}
                </div>
              )}
            </div>
            <div>
              <h3 className="font-semibold text-lg dark:text-gray-200">
                {meeting.createdBy.name.first} {meeting.createdBy.name.last}
              </h3>
              <p className="text-sm text-gray-500">Meeting Host</p>
            </div>
          </div>

          {/* Settings Menu */}
          <div className="relative">
            <Settings
              className="cursor-pointer text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
              onClick={() => {
                setIsSettingsOpen((prev) =>
                  prev == meeting.id ? "" : meeting.id
                );
                setCurrentMeetingId((prev) =>
                  prev == meeting.id ? "" : meeting.id
                );
              }}
            />
            {isSettingsOpen == meeting.id ? (
              <div className="absolute top-[125%] right-0 text-start min-w-44 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 py-1.5 rounded-xl shadow-lg overflow-hidden z-10">
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(
                      `${window.location.origin}/teamApp/meeting/${meeting.name}?meetID=${id}`
                    );
                    setIsSettingsOpen("");
                    showToast("Link Copied!", "success");
                  }}
                  className="text-sm hover:bg-gray-100 dark:hover:bg-gray-700 py-2 px-4 text-gray-700 dark:text-gray-200 text-start w-full"
                >
                  Copy Link
                </button>

                {meeting.createdBy._id === signedUser?.id &&
                  meeting.isPrivate && (
                    <button
                      onClick={() => openInviteModal(meeting.id)}
                      className="text-sm hover:bg-gray-100 dark:hover:bg-gray-700 py-2 px-4 text-gray-700 dark:text-gray-200 text-start w-full flex items-center gap-2"
                    >
                      Invite Employees
                    </button>
                  )}

                {meeting.createdBy._id === signedUser?.id && (
                  <button
                    onClick={handleDeleteMeeting}
                    disabled={isDeletingMeeting}
                    className={`text-sm py-2 px-4 text-start w-full font-medium ${
                      isDeletingMeeting
                        ? "bg-gray-100 dark:bg-gray-700 text-gray-400 dark:text-gray-500 cursor-not-allowed"
                        : "hover:bg-red-50 dark:hover:bg-red-900/20 text-red-600 dark:text-red-500"
                    }`}
                  >
                    {isDeletingMeeting ? "Deleting..." : "Delete Meeting"}
                  </button>
                )}
              </div>
            ) : null}
          </div>
        </div>
      </div>

      {/* Meeting Name */}
      <div className="px-6 py-4 border-b dark:border-gray-700">
        <h2 className="capitalize text-xl font-semibold text-gray-900 dark:text-gray-100 truncate">
          {meeting.name || "Untitled Meeting"}
        </h2>
      </div>

      {/* Meeting Info */}
      <div className="p-6 space-y-4">
        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
          {meeting.isPrivate ? (
            <Lock size={16} className="text-primary-500" />
          ) : (
            <Globe size={16} className="text-green-500" />
          )}
          <span>
            {meeting.isPrivate ? "Private Meeting" : "Public Meeting"}
          </span>
        </div>

        {meeting.startTime && (
          <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
            <Calendar size={16} className="text-blue-500" />
            <span>{formatScheduledTime(meeting.startTime)}</span>
          </div>
        )}

        {isActive ? (
          <button
            onClick={() => {
              window.location.href = `/teamApp/meeting/${meeting.name.trim() || "untitled"
                }?meetID=${id}`;
            }}
            className={`w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg transition-all duration-200
          bg-primary-600 hover:bg-primary-700 text-white shadow-lg hover:shadow-xl `}
          >
            <PlayCircle size={18} />
            Join Meeting
          </button>
        ) : (
          <button
            onClick={() => window.location.href = `/teamApp/meeting/${meeting.name || "untitled"}?meetID=${id}`}
            disabled={isScheduled}
            className={`w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg transition-all duration-200
            ${isScheduled
                ? "bg-gray-100 dark:bg-gray-700 text-gray-400 dark:text-gray-500 cursor-not-allowed"
                : "bg-primary-600 hover:bg-primary-700 text-white shadow-lg hover:shadow-xl"
              }`}
          >
            {isScheduled ? (
              <>
                <Calendar size={18} />
                <p>Waiting for scheduled time</p>
              </>
            ) : (
              <>
                <PlayCircle size={18} />
                Join Meeting
              </>
            )}
          </button>
        )}
      </div>
    </div >
  );
}
