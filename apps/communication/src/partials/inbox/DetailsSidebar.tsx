// First, create a new file DetailsSidebar.jsx
import React, { useEffect, useState } from "react";
import { X, PenSquare } from "lucide-react";
import AddTag from "./AddTag";
import { useDispatch } from "react-redux";
import {
  fetchContactById,
} from "@rofodio/store/contacts-slice";
import { AppDispatch } from "../../store/store";
import { Contact } from "../../lib/contacts";
import showToast from "@rofodio/utils/show-toast";
import { updateContactTag } from "../../store/slices/smsSlice";

interface DetailsSidebarPropbs {
  isOpen: boolean;
  onClose: () => void;
  selectedContact: Contact | null;
}
const DetailsSidebar: React.FC<DetailsSidebarPropbs> = ({
  isOpen,
  onClose,
  selectedContact,
}) => {
  if (!selectedContact) return null;
  
  const dispatch = useDispatch<AppDispatch>();
  const [selectedTags, setSelectedTags] = useState(
    selectedContact?.tags ? [...selectedContact?.tags] : []
  );
  const tagOptions = ["Test list", "Important", "Work", "Personal", "Project"];

  useEffect(() => {
    if (selectedContact?.tags) {
      setSelectedTags(selectedContact.tags);
    }
  }, [selectedContact]);

  // Handle tag updates
  const handleTagUpdate = async (newTags: string[]) => {
    try {
      const contactData = {
        tags: newTags,
      };

      await dispatch(
        updateContactTag({
          id: selectedContact.id,
          contactData,
        })
      ).unwrap();

      // Refresh contact data
      dispatch(fetchContactById(selectedContact.id));
    } catch (error) {
      showToast("Error updating tags", "error");
    }
  };

  const getAvatarSrc = (avatar: string | undefined) => {
    if (!avatar) {
      return "https://www.gravatar.com/avatar/?d=mp";
    }

    // Check if it's a full URL (starts with http or https)
    const isUrl = avatar.startsWith("http://") || avatar.startsWith("https://");

    return isUrl ? avatar : `/${avatar}`;
  };

  return (
    <div
      className={`w-full md:w-80 details-sidebar border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 flex flex-col overflow-y-auto rounded-r-3xl`}
    >
      {/* Header */}
        <div className="px-2 py-4 sm:p-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-lg text-gray-900 dark:text-gray-200">
            Details
          </h2>
          <button onClick={onClose}>
            <X size={18} className="text-gray-500 dark:text-gray-200" />
          </button>
        </div>
        <div className="flex flex-col items-center">
          <img
            src={getAvatarSrc(selectedContact?.avatar)}
            alt="Contact"
            className="w-16 h-16 rounded-full"
          />
          <h3 className="mt-2 font-medium text-gray-800 dark:text-gray-200">
            {selectedContact?.firstName && selectedContact?.lastName
              ? `${selectedContact.firstName || ""} ${selectedContact.lastName || ""}`.trim()
              : selectedContact?.name || "Unknown User"}
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-300">
            {selectedContact?.phoneNumbers?.length ? (
              selectedContact.phoneNumbers.map((num, index) => (
                <div key={index}>
                  {num.phone} ({num.phoneType})
                </div>
              ))
            ) : (
              "Unknown Number"
            )}
          </p>
        </div>
      </div>

      {/* Tags Section */}
      <div className="px-2 py-4 sm:p-4">
        <label className="font-semibold text-gray-900 dark:text-gray-200 mb-2 block">
          Add tag
        </label>
        <AddTag
          selectedTags={selectedTags}
          setSelectedTags={(newTags) => {
            const tags =
              typeof newTags === "function" ? newTags(selectedTags) : newTags;
            setSelectedTags(tags);
            handleTagUpdate(tags);
          }}
          availableTags={tagOptions}
        />
      </div>

      {/* Notes Section */}
      {selectedContact?.notes && selectedContact.notes.length > 0 && (
        <div className="px-2 py-4 sm:p-4 border-b border-gray-200 dark:border-gray-700">
          <h3 className="font-medium text-gray-800 dark:text-gray-200 mb-2">
            Notes
          </h3>
          {selectedContact.notes.map((note, index) => (
            <div
              key={note.id || index} // Prefer note.id if available; fallback to index
              className="text-sm text-gray-700 dark:text-gray-400 border border-gray-200 rounded-xl p-2 bg-gray-50 dark:bg-gray-700 dark:border-gray-600 mb-2"
            >
              <div>{note.content || "No Content Found"}</div>
              <div className="py-2" />
              <div className="text-xs text-gray-500 dark:text-gray-300 mt-2">
                {note.category || "No Category"}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Schedule Section */}
      <div className="px-2 py-4 sm:p-4">
        <h3 className="font-medium text-gray-800 dark:text-gray-200 mb-4">
          Schedule
        </h3>
        <div className="text-sm">
          {/* Today's schedule */}
          {/* <p className="text-primary-600 font-medium mb-3">TODAY</p>
          <div className="space-y-4">
            <div className="flex items-center gap-6">
              <span className="w-12 relative after:absolute after:top-0 after:bottom-0 after:bg-gray-700 dark:after:bg-gray-500 after:w-[2px] after:left-12">
                10:00
              </span>
              <div className="flex items-center gap-2">
                <div className="bg-white dark:bg-gray-800 z-10">
                  <PhoneOutgoing size={16} className="text-gray-400" />
                </div>
                <span className="text-gray-600 dark:text-gray-300">
                  Outgoing call
                </span>
              </div>
            </div>

            <div className="flex items-center gap-6">
              <span className="w-12 relative after:absolute after:top-0 after:bottom-0 after:bg-gray-700 dark:after:bg-gray-500 after:w-[2px] after:left-12">
                10:20
              </span>
              <div className="flex items-center gap-2">
                <div className="bg-white dark:bg-gray-800 z-10">
                  <PenSquare size={16} className="text-gray-400" />
                </div>
                <span className="text-gray-600 dark:text-gray-300">
                  SMS to Manar
                </span>
              </div>
            </div>
          </div> */}

          {/* Scheduled SMS messages */}
          {selectedContact?.scheduledMessages &&
            selectedContact.scheduledMessages.map((message) => {
              const sendDate = new Date(message.sendAt);
              const today = new Date();
              const tomorrow = new Date(today);
              tomorrow.setDate(tomorrow.getDate() + 1);

              let dateLabel = "";
              if (sendDate.toDateString() === today.toDateString()) {
                dateLabel = "TODAY";
              } else if (sendDate.toDateString() === tomorrow.toDateString()) {
                dateLabel = "TOMORROW";
              } else if (
                sendDate.getTime() - today.getTime() <=
                7 * 24 * 60 * 60 * 1000
              ) {
                dateLabel = "NEXT WEEK";
              } else {
                // Show the actual date in format "DD/MM" (day/month)
                dateLabel = `${sendDate.getDate()}/${sendDate.getMonth() + 1}/${sendDate.getFullYear()}`;
              }

              return (
                <div key={message.id}>
                  <p className="text-primary-600 font-medium mt-6 mb-3">
                    {dateLabel}
                  </p>
                  <div className="flex items-center gap-6">
                    <span className="w-12 relative after:absolute after:top-0 after:bottom-0 after:bg-gray-700 dark:after:bg-gray-500 after:w-[2px] after:left-12">
                      {sendDate.toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                    <div className="flex items-center gap-2">
                      <div className="bg-white dark:bg-gray-800 z-10">
                        <PenSquare size={16} className="text-gray-400" />
                      </div>
                      <span className="text-gray-600 dark:text-gray-300">
                        SMS to {message.sender.name}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}

          {/* Existing future schedule */}
          {/* <p className="text-primary-600 font-medium mt-6 mb-3">13/1</p>
          <div className="flex items-center gap-6">
            <span className="w-12 relative after:absolute after:top-0 after:bottom-0 after:bg-gray-700 dark:after:bg-gray-500 after:w-[2px] after:left-12">
              10:20
            </span>
            <div className="flex items-center gap-2">
              <PhoneOutgoing size={16} className="text-gray-400" />
              <span className="text-gray-600 dark:text-gray-300">
                Outgoing call
              </span>
            </div>
          </div> */}
        </div>
      </div>
    </div>
  );
};

export default DetailsSidebar;
