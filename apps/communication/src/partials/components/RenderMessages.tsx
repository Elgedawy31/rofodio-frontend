import React from "react";
import { formatTime } from "@rofodio/utils/utils";

interface Recipient {
  id: string;
  _id?: string;
  isDeleted?: boolean;
}

interface Sender {
  _id?: string;
  name?: {
    first?: string;
    last?: string;
  };
}

interface Message {
  _id: string;
  sender?: Sender;
  recipients?: Recipient[];
  messageBody?: string;
  createdAt: string;
  status?: 'sent' | 'delivered' | string;
  mediaUrls?: string[];
}

interface RenderMessagesProps {
  msg: Message;
}

const RenderMessages: React.FC<RenderMessagesProps> = ({ msg }) => {
  // Add null check for msg
  if (!msg) return null;

  const userString = localStorage.getItem("user") || "{}";
  const currentUserId = JSON.parse(userString)?.id;
  const isCurrentUser = msg?.sender?._id === currentUserId;
  const recipientIds = msg?.recipients?.map((r) => r.id).join(",") || "";
  const messageId = `${msg._id}-${recipientIds}`;

  // Safely access mediaUrls
  const mediaUrls = msg.mediaUrls || [];
  const hasMedia = mediaUrls.length > 0;

  // Determine message style based on conditions
  let messageStyle = "";
  if (msg?.recipients?.find((r) => r.isDeleted)) {
    messageStyle = `bg-white border-2 border-red-200 dark:bg-gray-700 dark:border-red-800 ${isCurrentUser ? "rounded-br-none" : "rounded-bl-none"}`;
  } else if (isCurrentUser) {
    messageStyle = "rounded-br-none bg-primary-50 dark:bg-gray-700";
  } else {
    messageStyle = "rounded-bl-none dark:bg-gray-400 bg-white border border-gray-200 dark:border-gray-500 dark:bg-opacity-70";
  }

  return (
    <div key={msg._id} className="w-full flex gap-2">
      <div
        className={`flex-grow flex ${isCurrentUser ? "justify-end" : "justify-start"}`}
      >
        <div
          className={`w-fit flex flex-col text-gray-800 dark:text-gray-100 pt-3 pb-3 mb-5 space-y-3 px-4 rounded-[30px] ${messageStyle} mb-1`}
        >
          <div className="flex flex-wrap items-center justify-between">
            <span
              className={`font-medium text-[16px] shrink-0 pr-5 ${isCurrentUser ? "dark:text-gray-200" : "dark:text-gray-200 text-gray-900"} capitalize`}
            >
              {`${msg?.sender?.name?.first || ""} ${msg?.sender?.name?.last || ""}`}
            </span>
            <div className="flex items-center gap-2">
              <span
                className={`text-[11px] shrink-0 ${isCurrentUser ? "text-gray-700 dark:text-gray-200" : "dark:text-gray-200 text-gray-700"}`}
              >
                {formatTime(msg?.createdAt)}
              </span>
              {msg?.status === "delivered" && (
                <span className="text-green-500 text-xs">✓✓</span>
              )}
              {msg?.status === "sent" && (
                <span className="text-blue-500 text-xs">✓</span>
              )}
            </div>
          </div>
          <span className="flex flex-col">
            {hasMedia && (
              <div className="mt-2 grid grid-cols-2 gap-2">
                {mediaUrls.map((url, index) => (
                  <div key={index} className="relative aspect-square m-3">
                    <img
                      src={url}
                      alt={`Message attachment ${index + 1}`}
                      className="w-full h-full object-cover rounded-lg shadow-lg dark:shadow-[0_2px_5px_#ffffff55]"
                      loading="lazy"
                    />
                  </div>
                ))}
              </div>
            )}
            <span
              className={`pr-5 text-[16px] whitespace-pre-line ${!isCurrentUser ? "dark:text-gray-200 text-gray-900" : ""}`}
            >
              {msg?.messageBody}
            </span>
          </span>
        </div>
      </div>
    </div>
  );
};

export default RenderMessages;
