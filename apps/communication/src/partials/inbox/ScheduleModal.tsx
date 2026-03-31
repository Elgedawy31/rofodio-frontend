import React, { useEffect, useRef, useState, ChangeEvent } from "react";
import { useForm, Controller } from "react-hook-form";
import { useDispatch } from "react-redux";
import {
  CircleX,
  CalendarClock,
  Paperclip,
} from "lucide-react";
import { DatePickerComponent } from "../components/ui/DatePickerComponent";
import { TimePickerField } from "../components/ui/TimePickerField";
import { getFileIcon } from "@rofodio/utils/utils";

import {
  getAllScheduledConversations,
  getContactScheduledSMS,
  scheduleNewSMS,
  updateScheduledSMS,
  uploadMMSMedia,
} from "../../store/slices/smsSlice";
import { AppDispatch } from "../../store/store";
import { ScheduledSMS } from "../../lib/Sms";
import showToast from "@rofodio/utils/show-toast";

interface ScheduleModalProps {
  isOpen: boolean;
  onClose: () => void;
  reschedule?: boolean;
  contactId: string;
  contactId2: string;
  selectedMessage?: ScheduledSMS | null;
  isForSchedulePage?: boolean;
}

interface FormData {
  messageBody: string;
  date: Date | null;
  sendAt: Date | null;
}

const ScheduleModal = ({
  isOpen,
  onClose,
  reschedule = false,
  contactId,
  contactId2,
  selectedMessage,
  isForSchedulePage = false
}: ScheduleModalProps) => {
  const [isMessage, setIsMessage] = useState(true);
  const [isScheduling, setIsScheduling] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const modalRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const dispatch = useDispatch<AppDispatch>();
  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    reset,
    trigger,
    control
  } = useForm({
    defaultValues: {
      messageBody: "",
      date: null as Date | null,
      sendAt: null as Date | null,
    },
    mode: 'onChange'
  });

  useEffect(() => {
    if (selectedMessage && reschedule) {
      const date = new Date(selectedMessage.sendAt);
      setValue("messageBody", selectedMessage.messageBody);
      setValue("date", date);
      setValue("sendAt", date);
    }
  }, [selectedMessage, reschedule, setValue]);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);

    // Check max count
    if (selectedFiles.length + files.length > 10) {
      alert("Maximum 10 files can be uploaded at once");
      return;
    }

    // Check file types and sizes
    const invalidFiles = files.filter((file) => {
      const validTypes = ["image/jpeg", "image/jpg", "image/png", "image/gif"];
      return !validTypes.includes(file.type) || file.size > 5 * 1024 * 1024;
    });

    if (invalidFiles.length > 0) {
      alert("Only JPEG, JPG, PNG, GIF files under 5MB are allowed");
      return;
    }

    setSelectedFiles((prevFiles) => [...prevFiles, ...files]);
  };

  const removeFile = (index: number) => {
    setSelectedFiles((prevFiles) => prevFiles.filter((_, i) => i !== index));
  };

  const onSubmit = async (data: FormData) => {
    // Trigger validation for all fields
    const isValid = await trigger(["messageBody", "date", "sendAt"]);
    if (!isValid) {
      return;
    }

    // Combine date from date picker with time from time picker
    if (!data.date || !data.sendAt) return;
    const combinedDate = new Date(data.date);
    const timeDate = new Date(data.sendAt);
    combinedDate.setHours(timeDate.getHours());
    combinedDate.setMinutes(timeDate.getMinutes());

    const combinedDateTime = combinedDate.toISOString();

    let mediaUrls: string[] = [];
    if (selectedFiles.length > 0) {
      try {
        const uploadResponse = await dispatch(
          uploadMMSMedia(selectedFiles)
        ).unwrap();
        mediaUrls = uploadResponse.map((file) => file.name);
      } catch (error) {
        showToast("Failed to upload media", "error");
        return;
      }
    }

    setIsScheduling(true);

    try {
      if (reschedule && selectedMessage) {
        // Handle update
        const updateData = {
        // messageBody: data.messageBody,
        sendAt: combinedDateTime,
        // recipients: [contactId],
        // directPhoneNumbers: (selectedMessage as any).directPhoneNumbers || [],
        // mediaUrls: [...(selectedMessage.mediaUrls || []), ...mediaUrls],
      };

        await dispatch(
          updateScheduledSMS({
            id: selectedMessage._id,
            updateData,
          })
        ).unwrap();

        if (isForSchedulePage) {

          await Promise.all([
            dispatch(getAllScheduledConversations({
              page: 1,
              limit: 10,
            })),
            contactId &&
            dispatch(
              getContactScheduledSMS({
                contactId,
                contactId2
              })
            ),
          ]);
        }
        window.dispatchEvent(new CustomEvent("clearMessageSelection"));
        showToast("SMS rescheduled successfully", "success");
        onClose();
      } else {
        // Handle new schedule
        const scheduleData = {
        recipients: [contactId],
        messageBody: data.messageBody,
        sendAt: combinedDateTime,
        directPhoneNumbers: [],
        mediaUrls,
      };

        await dispatch(scheduleNewSMS(scheduleData)).unwrap();

        if (isForSchedulePage) {
          await Promise.all([
            dispatch(getAllScheduledConversations({
              page: 1,
              limit: 10,
            })),
            contactId &&
            dispatch(
              getContactScheduledSMS({
                contactId,
                contactId2
              })
            ),
          ]);
        }
        showToast("SMS scheduled successfully", "success");
        reset();
        onClose();
      }
    } catch (error) {
      showToast(
        reschedule 
          ? "Failed to reschedule SMS" 
          : "Failed to schedule SMS", 
        "error"
      );
    } finally {
      setIsScheduling(false);
    }
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (modalRef.current && !modalRef.current.contains(event.target as Node)) {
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

  if (!isOpen) return null;

  const handleOverlayClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const handlePaste = async (e: React.ClipboardEvent<HTMLDivElement>) => {
    const items = e.clipboardData?.items;
    const imageItems = Array.from(items).filter(
      (item) => item.type.indexOf("image") !== -1
    );

    if (imageItems.length > 0) {
      e.preventDefault();
      const files = imageItems.map((item) => {
        const blob = item.getAsFile()!;
        return new File([blob], `pasted-image-${Date.now()}.png`, {
          type: "image/png",
        });
      });
      setSelectedFiles((prevFiles) => [...prevFiles, ...files]);
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50"
      onClick={handleOverlayClick}
    >
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 w-full max-w-xl mx-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-6 border-b dark:border-b-gray-600 pb-2">
          <div className="flex items-center gap-2">
            <CalendarClock className="text-gray-800" size={22} />
            <h2 className="text-lg font-semibold">{`${reschedule ? "Rechedule" : "Create Schedule"}`}</h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-800 hover:text-gray-600 dark:text-gray-300"
          >
            <CircleX size={20} />
          </button>
        </div>
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          className="hidden"
          multiple
          accept="image/jpeg,image/jpg,image/png,image/gif"
        />

        {selectedFiles.length > 0 && (
          <div className="mb-4 flex flex-wrap gap-2">
            {selectedFiles.map((file, index) => (
              <div
                key={index}
                className="group relative flex justify-center items-center w-20 h-20"
              >
                {file?.type.split("/")[0] === "image" ? (
                  <img
                    src={URL.createObjectURL(file)}
                    alt={file.name}
                    className="w-full h-full object-cover rounded"
                  />
                ) : (
                  getFileIcon(URL.createObjectURL(file))
                )}
                <button
                  onClick={() => removeFile(index)}
                  className="absolute -top-2 -right-2 bg-gray-500 text-white rounded-full w-7 h-7"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )}
        <form onSubmit={handleSubmit(onSubmit)}>
          {!reschedule && (
            <div className="mb-4" onPaste={handlePaste}>
              <div className="flex flex-col gap-4 mb-4">
                <label className="flex items-center font-semibold">
                  <input
                    type="radio"
                    checked={!isMessage}
                    onChange={() => setIsMessage(false)}
                    className="mr-2"
                  />
                  Call
                </label>
                <label className="flex items-center font-semibold">
                  <input
                    type="radio"
                    checked={isMessage}
                    onChange={() => setIsMessage(true)}
                    className="mr-2"
                  />
                  Message
                </label>
              </div>

              {isMessage && (
                <div className="mb-4">
                  <div className="relative">
                    <textarea
                      {...register("messageBody", { required: true })}
                      className="w-full border border-gray-200 dark:border-gray-600 dark:bg-gray-900 rounded-lg p-2 h-32"
                      placeholder="Type your message..."
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="absolute right-3 bottom-4 text-gray-700 dark:text-gray-300 hover:text-gray-700"
                      title="Attach files"
                    >
                      <Paperclip size={20} />
                    </button>
                  </div>
                  {errors.messageBody && (
                    <span className="text-red-500 text-sm">
                      Message is required
                    </span>
                  )}
                </div>
              )}
            </div>
          )}

          <div className="mb-4">
            <label className="block font-semibold mb-2">Date & Time</label>
            <div className="flex gap-4">
              <Controller
                name="date"
                control={control}
                rules={{ required: true }}
                render={({ field }) => (
                  <DatePickerComponent
                    label="Date"
                    required
                    value={field.value}
                    onChange={(date) => field.onChange(date)}
                  />
                )}
              />
              <Controller
                name="sendAt"
                control={control}
                rules={{ required: true }}
                render={({ field }) => (
                  <TimePickerField
                    label="Time"
                    required
                    value={field.value}
                    onChange={(time) => field.onChange(time)}
                  />
                )}
              />
            </div>
            {errors.date && (
              <span className="text-red-500 text-sm">Date is required</span>
            )}
            {errors.sendAt && (
              <span className="text-red-500 text-sm">Time is required</span>
            )}
          </div>

          <div className="flex gap-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2 px-4 border border-gray-300 dark:border-gray-500 dark:hover:bg-gray-700 rounded-full hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isScheduling}
              className={`flex-1 py-2 px-4 bg-primary-700 text-white rounded-full ${
                isScheduling 
                  ? 'opacity-70 cursor-not-allowed' 
                  : 'hover:bg-primary-600'
              }`}
            >
              {isScheduling 
                ? `${reschedule ? 'Rescheduling...' : 'Scheduling...'}` 
                : `${reschedule ? 'Reschedule' : 'Schedule'}`
              }
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ScheduleModal;
