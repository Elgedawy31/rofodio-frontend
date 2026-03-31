import React, { useState, useRef, ChangeEvent, FormEvent, ClipboardEvent, KeyboardEvent } from "react";
import { Paperclip, SendHorizonal, X } from "lucide-react";
import { getFileIcon } from "@rofodio/utils/utils";
import { useDispatch, useSelector } from "react-redux";
import { ThunkDispatch, AnyAction } from "@reduxjs/toolkit";
import showToast from "@rofodio/utils/show-toast";
import {
  getContactConversation,
  sendSMS,
  uploadMMSMedia,
} from "../../store/slices/smsSlice";
import { RootState } from "../../store/store";

interface SMSModalProps {
  isOpen: boolean;
  onClose: () => void;
  recipientId: string;
  phoneNumber: string;
  phoneNumberId?: string;
}

interface FileWithPreview extends File {
  preview?: string;
}

const SMSModal: React.FC<SMSModalProps> = ({ isOpen, onClose, recipientId, phoneNumber, phoneNumberId }) => {
  if (!isOpen) return null;

  const dispatch = useDispatch<ThunkDispatch<any, unknown, AnyAction>>();
  const [messageInput, setMessageInput] = useState<string>("");
  const [selectedFiles, setSelectedFiles] = useState<FileWithPreview[]>([]);
  const [isSending, setIsSending] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const { user: currentUser } = useSelector((state: RootState) => state.auth);
  const currentUserId = currentUser?.id

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (!event.target.files) return;

    const files = Array.from(event.target.files) as FileWithPreview[];

    // Check max count
    if (selectedFiles.length + files.length > 10) {
      showToast("Maximum 10 files can be uploaded at once", "error");
      return;
    }

    // Check file types and sizes
    const invalidFiles = files.filter((file) => {
      const validTypes = ["image/jpeg", "image/jpg", "image/png", "image/gif"];
      return !validTypes.includes(file.type) || file.size > 5 * 1024 * 1024;
    });

    if (invalidFiles.length > 0) {
      showToast("Only JPEG, JPG, PNG, GIF files under 5MB are allowed", "error");
      return;
    }

    setSelectedFiles((prevFiles) => [...prevFiles, ...files]);
  };

  const removeFile = (index: number) => {
    setSelectedFiles((prevFiles) => prevFiles.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!messageInput.trim() && selectedFiles.length === 0) {
      return;
    }

    setIsSending(true);

    try {
      let mediaUrls: any[] = [];
      if (selectedFiles.length > 0) {
        // Upload MMS media files first
        const uploadResponse = await dispatch(
          uploadMMSMedia(selectedFiles as any)
        ).unwrap();
        mediaUrls = uploadResponse.map((file: any) => file.name);
      }

      const smsData = {
        recipientIds: [{ id: recipientId, phoneNumberId: phoneNumberId }],
        messageBody: messageInput,
        mediaUrls,
      };

      await dispatch(sendSMS(smsData as any)).unwrap();

      // Clear the input after successful send
      setMessageInput("");
      setSelectedFiles([]);

      // Refresh the conversation to show the new message
      dispatch(
        getContactConversation({
          contactId: recipientId,
          contactId2: currentUserId ?? ""
        })
      );

      showToast("Message sent successfully", "success");
      onClose();
    } catch (error: any) {
      console.error("Failed to send SMS:", error);
      showToast(
        error?.message || "Failed to send message",
        "error"
      );
    } finally {
      setIsSending(false);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter") {
      if (e.shiftKey) {
        // Allow new line
        const textarea = textareaRef.current;
        if (textarea) {
          setTimeout(() => {
            textarea.style.height = "40px";
            textarea.style.height = `${Math.min(textarea.scrollHeight, 150)}px`;
          }, 0);
        }
      } else {
        // Send message
        e.preventDefault();
        handleSubmit(e as unknown as FormEvent);
      }
    }
  };

  const handleTextareaInput = (e: ChangeEvent<HTMLTextAreaElement>) => {
    const textarea = e.target;
    setMessageInput(textarea.value);

    // Adjust height based on content
    textarea.style.height = "40px";
    const newHeight = Math.min(textarea.scrollHeight, 150);
    textarea.style.height = `${newHeight}px`;
  };

  const handlePaste = async (e: ClipboardEvent<HTMLTextAreaElement>) => {
    const items = e.clipboardData?.items;
    if (!items) return;

    const imageItems = Array.from(items).filter(
      (item: DataTransferItem) => item.type.indexOf("image") !== -1
    );

    if (imageItems.length > 0) {
      e.preventDefault();
      const files = imageItems.map((item: DataTransferItem) => {
        const blob = item.getAsFile();
        if (!blob) return null;
        return new File([blob], `pasted-image-${Date.now()}.png`, {
          type: "image/png",
        });
      }).filter(Boolean) as File[];

      setSelectedFiles((prevFiles) => [...prevFiles, ...files]);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50" onClick={(e) => e.stopPropagation()}>
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg w-full max-w-md" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-between items-center p-4 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-medium text-gray-900 dark:text-white">
            Send SMS to {phoneNumber}
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-500 dark:text-gray-300 dark:hover:text-gray-300"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-4">
          {selectedFiles.length > 0 && (
            <div className="mb-4 flex flex-wrap gap-2 max-h-40 overflow-y-auto">
              {selectedFiles.map((file, index) => (
                <div
                  key={index}
                  className="group relative flex justify-center items-center w-16 h-16"
                >
                  {file.type.split("/")[0] === "image" ? (
                    <img
                      src={URL.createObjectURL(file)}
                      alt={file.name}
                      className="w-full h-full object-cover rounded"
                    />
                  ) : (
                    getFileIcon(URL.createObjectURL(file))
                  )}
                  <span className="truncate max-w-[16rem] invisible group-hover:visible absolute -bottom-8 left-1/2 -translate-x-1/2 px-2 py-1 bg-gray-800 text-white text-xs rounded whitespace-nowrap z-10">
                    {file.name}
                  </span>
                  <button
                    onClick={() => removeFile(index)}
                    className="absolute -top-2 -right-2 bg-gray-500 text-white rounded-full w-5 h-5 flex items-center justify-center"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <textarea
                ref={textareaRef}
                className="form-input w-full border border-gray-300 dark:border-gray-600 dark:bg-gray-700 rounded-lg focus:ring-primary-500 focus:border-primary-500 dark:focus:ring-primary-500 dark:focus:border-primary-500 placeholder-gray-500 py-2 px-3"
                placeholder="Type your message..."
                value={messageInput}
                onChange={handleTextareaInput}
                onKeyDown={handleKeyDown}
                onPaste={handlePaste}
                rows={3}
                style={{
                  resize: "none",
                  minHeight: "80px",
                  maxHeight: "150px",
                  overflow: "auto",
                }}
              />
            </div>

            <div className="flex justify-between items-center">
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                className="hidden"
                multiple
                accept="image/jpeg,image/jpg,image/png,image/gif"
              />

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300"
                title="Attach MMS media"
              >
                <Paperclip className="w-5 h-5" />
              </button>

              <button
                type="submit"
                disabled={isSending || (!messageInput.trim() && selectedFiles.length === 0)}
                className={`px-4 py-2 rounded-lg flex items-center gap-2 ${isSending || (!messageInput.trim() && selectedFiles.length === 0)
                  ? "bg-gray-300 text-gray-500 dark:text-gray-300 dark:bg-gray-600 dark:text-gray-400 cursor-not-allowed"
                  : "bg-primary-600 text-white hover:bg-primary-700"
                  }`}
              >
                {isSending ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Sending...
                  </>
                ) : (
                  <>
                    <SendHorizonal className="w-4 h-4" />
                    Send
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default SMSModal;
