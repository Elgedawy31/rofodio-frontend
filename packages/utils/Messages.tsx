import { ChatInfo, ChatLoadInfo, Message, Messages, User } from "./utilsTypes";
import socket from "./socketService";
import React from "react";

export const getChatMessages = (
  chatId: string,
  type: string,
  messages: Messages
): Message[] => {
  switch (type) {
    case "channel":
      return messages.channel[chatId]?.messages || [];
    case "group":
      return messages.group[chatId]?.messages || [];
    case "dm":
      return messages.dm[chatId]?.messages || [];
    default:
      return [];
  }
};

export const getChatLoadInfo = (
  chatId: string,
  type: string,
  chatLoadInfo: ChatLoadInfo
): ChatInfo | null => {
  switch (type) {
    case "channel":
      return chatLoadInfo.channel[chatId];
    case "group":
      return chatLoadInfo.group[chatId];
    case "dm":
      return chatLoadInfo.dm[chatId];
    default:
      return null;
  }
};

export function selectChat(
  otherUserId: string,
  signedUser: User | null,
  users: User[],
  dispatch: any,
  setActiveChatAndSync: React.Dispatch<React.SetStateAction<any>>,
  setMsgSidebarOpen: React.Dispatch<React.SetStateAction<boolean>>
) {
  const chatUser = users?.find((u: User) => u.id === otherUserId);
  if (!signedUser) return;
  if (signedUser?.id === otherUserId && users?.length) {
    dispatch(
      setActiveChatAndSync({
        type: "dm",
        id: `dm_${otherUserId}_${otherUserId}`,
        name: `${chatUser?.name?.first} ${chatUser?.name?.last}`,
      })
    );

    socket?.emit("joinConversation", {
      conversationType: "dm",
      conversationId: `dm_${[signedUser?.id, otherUserId].sort().join("_")}`,
    });

  } else {
    dispatch(
      setActiveChatAndSync({
        type: "dm",
        id: `dm_${[signedUser?.id, otherUserId].sort().join("_")}`,
        name: `${chatUser?.name?.first} ${chatUser?.name?.last}`,
      })
    );

    socket?.emit("joinConversation", {
      conversationType: "dm",
      conversationId: `dm_${[signedUser?.id, otherUserId].sort().join("_")}`,
    });
  }
  setMsgSidebarOpen(false);
}

export function selectGroupOrChannelChat(
  chatId: string,
  chatType: "group" | "channel",
  dispatch: any,
  setActiveChatAndSync: React.Dispatch<React.SetStateAction<any>>,
  setMsgSidebarOpen: React.Dispatch<React.SetStateAction<boolean>>,
  setMsgReplyingTo?: React.Dispatch<React.SetStateAction<any>>
) {
  if (!chatId || !chatType) return;

  // Clear any reply state if provided
  if (setMsgReplyingTo) {
    setMsgReplyingTo(null);
  }

  // Set active chat in Redux store
  dispatch(
    setActiveChatAndSync({
      type: chatType,
      id: chatId,
    })
  );

  // Join the conversation via socket
  socket?.emit("joinConversation", {
    conversationId: chatId,
    conversationType: chatType,
  });

  // Close sidebar
  setMsgSidebarOpen(false);
}


export function formatMessageContent(content: string | undefined, sender: boolean) {
  if (!content) return null;
  return content.split("\n").map((line, index) => {
    // Find @ mentions and following text until period
    const parts = line.split(/(@\w+[^.]*\.)/g).map((part, partIndex) => {
      if (part.startsWith("@")) {
        // Apply styling to @ mention and following text
        return (
          <span
            key={partIndex} className={`${sender ? "text-primary-500 dark:text-primary-400" : "text-primary-900 dark:text-primary-900"
              }  font-extrabold `} >
            {part}
          </span>
        );
      }
      return part;
    });

    return (
      <React.Fragment key={index}>
        {parts}
        {index < content.split("\n").length - 1 && <br />}
      </React.Fragment>
    );
  });
}
