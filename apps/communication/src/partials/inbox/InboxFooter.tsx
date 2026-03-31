import React, { useState, useRef, useEffect, memo, ChangeEvent, KeyboardEvent, ClipboardEvent, FormEvent } from "react";
import { ConversationItem, Participant, ScheduledConversation } from "../../lib/Sms";
import { SendHorizonal, Paperclip } from "lucide-react";
import { getFileIcon } from "@rofodio/utils/utils";
import { useDispatch } from "react-redux";
import {
  getContactConversation,
  sendSMS,
  uploadMMSMedia,
} from "../../store/slices/smsSlice";
import { AppDispatch } from "../../store/store";
import showToast from "@rofodio/utils/show-toast";
import { isConversationItem, isScheduledConversation } from "../../pages/inbox/Inbox";

type ConversationType = ConversationItem | ScheduledConversation;
interface InboxFooterProps {
  selectedChat: ConversationItem | ScheduledConversation | null;
  currentUserId?: string
  isForSchedulePage?: boolean
}

const InboxFooter = ({ selectedChat, currentUserId, isForSchedulePage = false }: InboxFooterProps) => {
  if (!selectedChat) return null;

  const dispatch = useDispatch<AppDispatch>();
  const [messageInput, setMessageInput] = useState("");
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [isSending, setIsSending] = useState(false);
  const [isThirdParty, setIsThirdParty] = useState(false);

  useEffect(() => {
    setMessageInput("");
    setSelectedFiles([]);
    isThirdPartyParticipant(selectedChat)
  }, [selectedChat]);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (!event.target.files) return;
    const files = Array.from(event.target.files);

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
    if (!messageInput.trim()) {
      showToast("Please enter a message", "error");
      return;
    }

    if (isSending) return;
    setIsSending(true);

    try {
      let mediaUrls: string[] = [];
      if (selectedFiles.length > 0) {
        // Upload MMS media files first
        const uploadResponse = await dispatch(
          uploadMMSMedia(selectedFiles)
        ).unwrap();
        mediaUrls = uploadResponse.map((file) => file.name);
      }

      let recipientIds: string[] = [];
      let directPhoneNumbers: string[] = [];
      let mainParticipant

      if (isConversationItem(selectedChat) && selectedChat.participants) {
        mainParticipant = selectedChat.participants.find(p => p?.contactId !== currentUserId)

        if (mainParticipant?.contactId && mainParticipant.model !== "DirectNumber") {
          recipientIds = [mainParticipant.contactId];
        }

        if (mainParticipant?.contactId && mainParticipant?.model === "DirectNumber") {
          directPhoneNumbers = [mainParticipant.contactId];
        }

      } else if (isScheduledConversation(selectedChat) && selectedChat.recipient) {
        
        if (selectedChat.recipient?.id && selectedChat.recipient.model !== "DirectNumber") {
          recipientIds = [selectedChat.recipient?.id];
        } else {
          directPhoneNumbers = [selectedChat.recipient?.id];
        }
      }

      const smsData = {
        recipientIds,
        messageBody: messageInput,
        directPhoneNumbers,
        mediaUrls,
      };

      setMessageInput("");
      await dispatch(sendSMS(smsData)).unwrap();
      // Clear the input after successful send
      setSelectedFiles([]);

      // Reset textarea height after sending
      if (textareaRef.current) {
        textareaRef.current.style.height = "40px";
      }

      if(!isForSchedulePage && isConversationItem(selectedChat)){
         const directNumberParticipant = selectedChat.participants.find(p=> p.model === "DirectNumber")
        let mainParticipant;
        let otherParticipant;

        if(directNumberParticipant){
          mainParticipant = directNumberParticipant;
          otherParticipant = selectedChat.participants?.find(p=> p.contactId !== directNumberParticipant.contactId);
        }else {
          const notCurrentUser = selectedChat.participants.find(p=> p.contactId !== currentUserId)
          const otherUser = selectedChat.participants.find(p=> p.contactId !== notCurrentUser?.contactId)
          mainParticipant = notCurrentUser;
          otherParticipant = otherUser;
        }
        // Refresh the conversation to show the new message
        dispatch(
          getContactConversation({
            contactId: mainParticipant?.contactId ?? "",
            contactId2: otherParticipant?.contactId ?? ""
          })
        );
      }
    } catch (error) {
      showToast("Failed to send message", "error");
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
        handleSubmit(e);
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
    const imageItems = Array.from(items).filter(
      (item) => item.type.indexOf("image") !== -1
    );

    if (imageItems.length > 0) {
      e.preventDefault();
      const files = imageItems
        .map((item) => {
          const blob = item.getAsFile();
          if (!blob) return null;
          return new File([blob], `pasted-image-${Date.now()}.png`, {
            type: "image/png",
          });
        })
        .filter((file): file is File => file !== null);
      setSelectedFiles((prevFiles) => [...prevFiles, ...files]);
    }
  };

  const isThirdPartyParticipant = (selectedChat: ConversationType) => {
    const isThirdParty = Array.isArray((selectedChat as ConversationItem).participants) ?
      (selectedChat as any).participants.some((participant: Participant) => participant.contactId === currentUserId)
      : (selectedChat as ScheduledConversation).sender.id === currentUserId

    setIsThirdParty(!isThirdParty)
    return !isThirdParty;
  }

  return (
    <div className="sticky  mb-1 bg-white dark:bg-gray-900">
      {selectedFiles.length > 0 && (
        <div className="absolute bottom-full w-full flex flex-wrap gap-2 py-4 px-8 bg-gray-100/60 dark:bg-gray-800/60 border-t dark:border-gray-700 border-gray-200">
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
              <span className="truncate max-w-[16rem] ml-20 invisible group-hover:visible absolute -bottom-8 left-1/2 -translate-x-1/2 px-2 py-1 bg-gray-800 text-white text-xs rounded whitespace-nowrap">
                {file?.name}
              </span>
              <button
                onClick={() => removeFile(index)}
                className="absolute -top-2 -right-2 bg-gray-500 text-white rounded-full w-7 h-7 "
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

        {(isForSchedulePage || !isThirdParty) &&
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="btn p-1 hover:bg-mainBg dark:text-gray-800 dark:hover:bg-gray-800 whitespace-nowrap flex justify-center items-center rounded-full h-10 w-10 text-primary-500 hover:text-primary-900 mr-2"
            title="Attach MMS media"
          >
            <Paperclip className="w-6 h-6 dark:text-primary-500" />
          </button>
        }
        <form className="grow flex" onSubmit={handleSubmit}>
          <div className="grow mr-3 relative">
            <div className="relative">
              <textarea
                ref={textareaRef}
                className={`form-input  w-full border border-gray-300 dark:border-gray-600 dark:bg-gray-800 rounded-xl focus:bg-white dark:focus:bg-gray-800 placeholder-gray-500 py-2 px-3 disabled:cursor-not-allowed ${(!isForSchedulePage && isThirdParty) && "bg-transparent border-0"}`}
                placeholder={(!isForSchedulePage && isThirdParty) ? "Can not reply to this conversation!" : "Type a message"}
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
                disabled={!isForSchedulePage && isThirdParty}
              />
            </div>
          </div>
          {(!isThirdParty || isForSchedulePage) &&
            <button
              type="submit"
              disabled={isSending || !messageInput.trim()}
              className={`btn p-1 hover:bg-mainBg dark:text-gray-800 dark:hover:bg-gray-800 whitespace-nowrap flex justify-center items-center rounded-full h-10 ${isSending ? "w-auto px-3" : "w-10"
                } text-primary-500 hover:text-primary-900 disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              {isSending ? (
                <span className="flex items-center gap-2 dark:text-primary-300">
                  <SendHorizonal className="w-6 h-6 dark:text-primary-300 animate-pulse" />
                  Sending...
                </span>
              ) : (
                <SendHorizonal className="w-6 h-6 dark:text-primary-500" />
              )}
            </button>
          }
        </form>
      </div>
    </div>
  );
}

export default memo(InboxFooter);
