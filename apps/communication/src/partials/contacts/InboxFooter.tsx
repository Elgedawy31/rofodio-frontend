import React, { useState, useRef, ChangeEvent, FormEvent, ClipboardEvent, KeyboardEvent } from "react";
import { Paperclip, SendHorizonal } from "lucide-react";
import { getFileIcon } from "@rofodio/utils/utils";
import { useDispatch, useSelector } from "react-redux";
import { ThunkDispatch, AnyAction } from "@reduxjs/toolkit";
import showToast from "@rofodio/utils/show-toast";
import {
  getContactConversation,
  sendSMS,
  uploadMMSMedia,
} from "../../store/slices/smsSlice";
import { fetchGroupMsgs, sendGroupMsg } from "@rofodio/store/contacts-slice";
import { RootState } from "../../store/store";


interface Chat {
  contactId?: string;
  [key: string]: any;
}

interface InboxFooterProps {
  selectedChat: Chat | null;
  type: string;
  testId: string | any;
  groupId: string | null;
}

interface FileWithPreview extends File {
  preview?: string;
}

function InboxFooter({ selectedChat, type, testId, groupId }: InboxFooterProps) {
  if (!selectedChat && !testId) return null;
  const dispatch = useDispatch<ThunkDispatch<any, unknown, AnyAction>>();

  const [messageInput, setMessageInput] = useState<string>("");
  const [selectedFiles, setSelectedFiles] = useState<FileWithPreview[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const { user: currentUser } = useSelector((state: RootState) => state.auth);
  const currentUserId = currentUser?.id

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (!event.target.files) return;

    const files = Array.from(event.target.files) as FileWithPreview[];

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

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!messageInput.trim() && selectedFiles.length === 0) {
      return;
    }

    try {
      let mediaUrls: any[] = [];
      if (selectedFiles.length > 0) {
        // Upload MMS media files first
        const uploadResponse = await dispatch(
          uploadMMSMedia(selectedFiles as any)
        ).unwrap();
        mediaUrls = uploadResponse.map((file: any) => file.name);
      }

      if (type === "group" && groupId) {
        const smsData = {
          recipientIds: [testId],
          messageBody: messageInput,
          isGroup: true,
          groupId: groupId,
          mediaUrls,
        };
        await dispatch(sendGroupMsg(smsData as any)).unwrap();
      } else {
        const smsData = {
          recipientIds: [selectedChat?.contactId || testId],
          messageBody: messageInput,
          mediaUrls,
        };

        await dispatch(sendSMS(smsData as any)).unwrap();
      }
      // Clear the input after successful send
      setMessageInput("");
      setSelectedFiles([]);

      // Reset textarea height after sending
      if (textareaRef.current) {
        textareaRef.current.style.height = "40px";
      }

      // Refresh the conversation to show the new message
      if (type === "group" && groupId) {
        dispatch(fetchGroupMsgs(groupId as any));
      } else {
        dispatch(
          getContactConversation({
            contactId: selectedChat?.contactId || testId,
            contactId2: currentUserId
          } as any)
        );
      }
      showToast("Message sent successfully", "success");
    } catch (error: any) {
      console.error("Failed to send SMS:", error);
      showToast(
        error?.message || "Failed to send message",
        "error"
      );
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
    <div className="sticky mb-1 bg-white dark:bg-gray-900">
      {selectedFiles.length > 0 && (
        <div className="absolute bottom-full w-full flex flex-wrap gap-2 py-4 px-8 bg-gray-100/60 dark:bg-gray-800/60 border-t dark:border-gray-700 border-gray-200">
          {selectedFiles.map((file, index) => (
            <div
              key={index}
              className="group relative flex justify-center items-center w-20 h-20"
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
              <span className="truncate max-w-[16rem] ml-20 invisible group-hover:visible absolute -bottom-8 left-1/2 -translate-x-1/2 px-2 py-1 bg-gray-800 text-white text-xs rounded whitespace-nowrap">
                {file.name}
              </span>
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

      <div className="relative flex items-end justify-between px-4 sm:px-6 md:px-5 py-3 border-t border-gray-200 dark:border-gray-700/60">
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
          className="btn p-1 hover:bg-mainBg dark:text-gray-800 dark:hover:bg-gray-800 whitespace-nowrap flex justify-center items-center rounded-full h-10 w-10 text-primary-500 hover:text-primary-900 mr-2"
          title="Attach MMS media"
        >
          <Paperclip className="w-6 h-6 dark:text-primary-500" />
        </button>

        <form className="grow flex" onSubmit={handleSubmit}>
          <div className="grow mr-3 relative">
            <div className="relative">
              <textarea
                ref={textareaRef}
                className="form-input w-full border border-gray-300 dark:border-gray-600 dark:bg-gray-800 rounded-xl focus:bg-white dark:focus:bg-gray-800 placeholder-gray-500 py-2 px-3"
                placeholder="Type a message"
                value={messageInput}
                onChange={handleTextareaInput}
                onKeyDown={handleKeyDown}
                onPaste={handlePaste}
                rows={1}
                style={{
                  resize: "none",
                  minHeight: "40px",
                  maxHeight: "150px",
                  overflow: "hidden",
                  lineHeight: "20px",
                }}
              />
            </div>
          </div>
          <button
            type="submit"
            className="btn p-1 hover:bg-mainBg dark:text-gray-800 dark:hover:bg-gray-800 whitespace-nowrap flex justify-center items-center rounded-full h-10 w-10 text-primary-500 hover:text-primary-900"
          >
            <SendHorizonal className="w-6 h-6 dark:text-primary-500" />
          </button>
        </form>
      </div>
    </div>
  );
}

export default InboxFooter;
