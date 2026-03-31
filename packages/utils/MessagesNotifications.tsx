import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import Cookies from "js-cookie";
import socket from "./socketService";
import {
  addChatNotification,
  syncNotificationsWithLocalStorage,
  setPinnedMessages,
} from "../store/ChatsSlice";
import { truncateMessage } from "./Utils";
import {
  MessageNotificationData,
  PinnedMessageData,
  SetPinnedMessagesPayload,
} from "@rofodio/types/messages";
import showToast from "./showToast";

// Lazy load notification sound
const notificationSound = new Audio("/notificationSound.mp3");
notificationSound.preload = "none"; // Only load when needed

/**
 * Custom hook to handle message notifications and pinned messages
 * @returns Object containing handler functions for message notifications and pinned messages
 */
export const useMessagesNotifications = (user: any, channels: any, groups: any, activeChat: any) => {


  const dispatch = useDispatch<any>()
  const handleMessageNotification = ({
    sender,
    conversationId,
    conversationType,
    message,
  }: MessageNotificationData) => {
    if (activeChat.id === conversationId || sender.id === user?.id) return;

    notificationSound.load();
    notificationSound
      .play()
      .catch((err) => console.log("Error playing sound:", err));

    let chatName = "";
    const senderName = sender.name.first;

    if (conversationType === "channel") {
      chatName = `#Channel : ${channels.list.find((channel: any) => channel._id === conversationId)?.name
        }`;
    } else if (conversationType === "group") {
      chatName = `Group : ${groups.list.find((group: any) => group._id === conversationId)?.name
        }`;
    } else {
      chatName = senderName;
    }

    showToast(
      <div className={conversationType !== "dm" ? "" : "mt-1"}>
        {conversationType !== "dm" && (
          <p className="font-extrabold text-md  capitalize">
            {chatName}
          </p>
        )}
        <p>
          <span className="font-medium text-sm text-[#bbf5f5] capitalize">
            {senderName}:{" "}
          </span>
          <span className="text-xs max-w-[400px] ">
            {message.content.startsWith("https://giphy.com/gifs/")
              ? "Sent a GIF"
              : message?.attachments?.length
                ? "Sent an attachment"
                : truncateMessage(message.content)}
          </span>
        </p>
      </div>,
      "message"
    );

    if (
      activeChat.type !== conversationType ||
      activeChat.id !== conversationId
    ) {
      dispatch(
        addChatNotification({
          chatType: conversationType,
          chatId: conversationId,
        })
      );

      dispatch(syncNotificationsWithLocalStorage(null));
    }
  };

  /**
   * Handle pinned messages updates
   */
  const handlePinnedMessages = (data: PinnedMessageData): void => {
    const { type: conversationType, roomId, pinnedMessages } = data;
    const conversationId: string = roomId?.startsWith("channel_")
      ? roomId.split("_")[1]
      : roomId?.startsWith("group_")
        ? roomId.split("_")[1]
        : roomId;

    dispatch(
      setPinnedMessages({
        conversationType,
        conversationId,
        pinnedMessages,
      } as SetPinnedMessagesPayload)
    );
  };

  // Set up socket event listeners for message notifications and pinned messages
  useEffect(() => {
    const token = Cookies.get("token");
    if (!token) return;

    socket?.on("messageNotification", handleMessageNotification);
    socket?.on("chatChange", handlePinnedMessages);

    return () => {
      socket?.off("messageNotification");
      socket?.off("chatChange");
    };
  }, [channels, groups, activeChat, user]);

  return {
    handleMessageNotification,
    handlePinnedMessages
  };
};
