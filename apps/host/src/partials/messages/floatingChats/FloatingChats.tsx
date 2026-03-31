import { useState, useRef, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { MessageSquare } from "lucide-react";
import socket from "@rofodio/utils/socket-service";
import {
  setActiveChatAndSync,
  addNewMessage,
  setMessages,
  syncNotificationsWithLocalStorage,
  updateMessagesDelivered,
  updateMessagesSeen,
  setActiveChat,
} from "@rofodio/store/chats-slice";
import { useLocation, useMatch } from "react-router-dom";

import MaximizedChat from "./MaximizedChat";
import MinimizedChat from "./MinimizedChat";
import NewChat from "./NewChat";
import Cookies from "js-cookie";
import { AppDispatch, RootState } from "../../../store/Store";
import { Chat, ChatTypes } from "@rofodio/types/messages";
import { getChatLoadInfo, getChatMessages } from "@rofodio/utils/messages";
import { getChatsStatus } from "@rofodio/utils/utils";

export default function FloatingChats() {
  const [minimizedChats, setMinimizedChats] = useState<Chat[]>([]);
  const [maximizedChats, setMaximizedChats] = useState<Chat[]>([]);
  const [showNewChatDialog, setShowNewChatDialog] = useState(false);
  const messagesEndRef = useRef<{ [key: string]: HTMLDivElement | null }>({});

  const location = useLocation();
  const dispatch = useDispatch<AppDispatch>();
  const limit = 10;

  const isThankYou = useMatch("/teamApp/thank-you");
  const isBooking = useMatch("/teamApp/booking/:id");
  const routesWithoutLayout = !!isBooking || !!isThankYou

  const { user, users } = useSelector((state: RootState) => state.auth);
  const { channels, groups, messages, chatLoadInfo } = useSelector(
    (state: RootState) => state.chats
  );
  const token = Cookies.get("token");

  // Maximized windows count based on screen width logic
  // ================================================================
  const [maxmizedWindowsCount, setMaxmizedWindowsCount] = useState(
    getItemCount(window.innerWidth)
  );

  function getItemCount(width: number) {
    if (width > 1399) {
      return 3;
    } else if (width > 1080) {
      return 2;
    } else {
      return 1;
    }
  }

  const updateItemCount = () => {
    setMaxmizedWindowsCount(getItemCount(window.innerWidth));
  };

  useEffect(() => {
    window.addEventListener("resize", updateItemCount);
    // Run the function once to set initial count based on current width
    updateItemCount();

    return () => window.removeEventListener("resize", updateItemCount);
  }, []);

  useEffect(() => {
    if (maximizedChats.length >= maxmizedWindowsCount) {
      const oldestChat = maximizedChats[0];
      setMinimizedChats((prev) => [...prev, oldestChat]);
      setMaximizedChats((prev) => [...prev.slice(1)]);
    }
  }, [maxmizedWindowsCount]);
  // ================================================================
  // Socket event listeners
  useEffect(() => {
    // Handle new messages
    socket?.on("connect", () => {
    });

    socket?.on("newMessage", (message) => {
      dispatch(addNewMessage(message));
    });

    // Handle messages history
    socket?.on("messages", (data) => {
      const { messages, pagination, conversationType, conversationId } = data;
      dispatch(
        setMessages({
          conversationType,
          conversationId,
          messages,
          pagination,
        })
      );
    });

    socket?.on("unreadMessages", (unreadMessages) => {
      if (
        unreadMessages?.dm?.length ||
        unreadMessages?.channel?.length ||
        unreadMessages?.group?.length
      ) {
        dispatch(syncNotificationsWithLocalStorage(unreadMessages));
      }
    });
    socket?.on("messagesSeen", (messagesSeen) => {
      dispatch(updateMessagesSeen(messagesSeen));
    });
    socket?.on("messagesDelivered", (messagesDelivered) => {
      dispatch(updateMessagesDelivered(messagesDelivered));
    });

    return () => {
      // Emit leaveChat event when navigating away
      if (socket?.connected) {
        socket.emit("leaveChat");
        dispatch(setActiveChat({ type: "reset" }));
      }
      socket?.off("messagesSeen");
      socket?.off("messagesDelivered");
      socket?.off("newMessage");
      socket?.off("messages");
      socket?.off("unreadMessages");
    };
  }, [socket]);

  const scrollToBottom = (chatId: string) => {
    messagesEndRef.current[chatId]?.scrollIntoView({ behavior: "smooth" });
  };

  // Scroll to bottom whenever messages change
  useEffect(() => {
    Object.keys(messagesEndRef.current).forEach((chatId) => {
      scrollToBottom(chatId);
    });
  }, [
    messages.dm.length,
    messages.channel.length,
    messages.group.length,
    minimizedChats,
    maximizedChats,
  ]);

  const getChatInfo = (chatId: string, type: string): any => {
    switch (type) {
      case "channel": {
        return channels.list.find((channel) => channel._id === chatId);
      }
      case "group": {
        return groups.list.find((group) => group._id === chatId);
      }
      case "dm": {
        const [, userId1, userId2] = chatId.split("_");
        const otherUserId = userId1 === user?.id ? userId2 : userId1;
        return users?.find((u) => u.id === otherUserId);
      }
      default: {
        return null;
      }
    }
  };

  const fetchMessages = (chatId: string, type: string, page: number): void => {
    if (type === "dm") {
      socket?.emit("fetchMessages", {
        conversationType: type,
        conversationId: chatId === user?.id ? `dm_${chatId}_${chatId}` : chatId,
        page,
        limit,
      });
    } else {
      socket?.emit("fetchMessages", {
        conversationType: type,
        conversationId: chatId,
        page,
        limit,
      });
    }
  };

  useEffect(() => {
    maximizedChats.forEach(({ id, type }) => {
      const info = getChatLoadInfo(id, type, chatLoadInfo);
      if (!info || (!info.fullyLoaded && info.lastLoadedPage === 0)) {
        fetchMessages(id, type, 1);
      }
    });
  }, [maximizedChats]);

  const chatsStatus = getChatsStatus();

  const handleMaximize = (chatId: string, type: ChatTypes) => {
    setMinimizedChats((prev) => prev?.filter((chat) => chat.id !== chatId));
    if (!maximizedChats.find((chat) => chat.id === chatId)) {
      // If we're at the limit of maxmizedWindowsCount chats, minimize the oldest one
      if (maximizedChats.length >= maxmizedWindowsCount) {
        const oldestChat = maximizedChats[0];
        setMinimizedChats((prev) => [...prev, oldestChat]);
        setMaximizedChats((prev) => [...prev.slice(1), { id: chatId, type }]);
      } else {
        setMaximizedChats((prev) => [...prev, { id: chatId, type }]);
      }

      // Join conversation when maximizing
      if (type === "dm") {
        if (chatId === user?.id) {
          socket?.emit("joinConversation", {
            conversationType: "dm",
            conversationId: `dm_${[user?.id, chatId].sort().join("_")}`,
          });
          dispatch(
            setActiveChatAndSync({
              type: "dm",
              id: `dm_${chatId}_${chatId}`,
              name: users?.find((u) => u.id === chatId)?.name?.first || "Unknown",
            })
          );
        } else {
          const [, , userId2] = chatId.split("_");
          socket?.emit("joinConversation", {
            conversationType: "dm",
            conversationId: chatId,
          });
          dispatch(
            setActiveChatAndSync({
              type: "dm",
              id: chatId,
              name: users?.find((u) => u.id === userId2)?.name?.first || "Unknown",
            })
          );
        }
      } else {
        socket?.emit("joinConversation", {
          conversationType: type,
          conversationId: chatId,
        });
        const chatInfo = getChatInfo(chatId, type);
        dispatch(
          setActiveChatAndSync({
            type,
            id: chatId,
            name: `${chatInfo?.name}`,
          })
        );
      }
    }
  };

  useEffect(() => {
    if (location.pathname.includes("messages")) {
      const chats: Chat[] = [];
      maximizedChats.forEach((chat) => {
        chats.push({ id: chat.id, type: chat.type });
      });
      setMinimizedChats([...minimizedChats, ...chats]);

      setMaximizedChats([]);
    }
  }, [location.pathname]);


  const showFloatingChats = location.pathname !== "/signin" &&
    location.pathname !== "/forget-password" &&
    !location.pathname.includes("/reset-password") &&
    !location.pathname.includes("/messenger") && !routesWithoutLayout

  return (
    <div
      className={`${showFloatingChats ? "bottom-0" : "hidden"
        } bottom-0 fixed  right-3 flex items-end space-y-2 z-50 w-fit`}
    >
      {/* New Chat Dialog */}
      {showNewChatDialog ? (
        <NewChat
          setShowNewChatDialog={setShowNewChatDialog}
          handleMaximize={handleMaximize}
          chatsStatus={chatsStatus}
          getChatInfo={getChatInfo}
        />
      ) : null}

      {/* Maximized chats */}
      {maximizedChats?.length ? (
        <div className="flex items-end space-x-2  mr-2 sm:mr-8 bottom-0">
          {maximizedChats?.map(({ id, type }) => {
            const chatInfo = getChatInfo(id, type);
            const chatMessages = getChatMessages(id, type, messages);
            const loadInfo = getChatLoadInfo(id, type, chatLoadInfo);
            const name = (type === "dm" && chatInfo?.name)
              ? `${chatInfo.name.first} ${chatInfo.name.last}`
              : (typeof chatInfo?.name === 'string' ? chatInfo.name : "Chat");

            return (
              <MaximizedChat
                key={id}
                id={id}
                type={type}
                chatInfo={chatInfo}
                chatMessages={chatMessages}
                loadInfo={loadInfo}
                name={name}
                messagesEndRef={messagesEndRef}
                minimizedChats={minimizedChats}
                maximizedChats={maximizedChats}
                setMinimizedChats={setMinimizedChats}
                setMaximizedChats={setMaximizedChats}
                fetchMessages={fetchMessages}
                handleMaximize={handleMaximize}
                getChatInfo={getChatInfo}
              />
            );
          })}
        </div>
      ) : null}

      <div className="flex flex-col items-center space-y-2 pr-1 sm:pr-4 pb-6 w-fit">
        {/* Minimized chats as circles */}
        <div className="flex flex-col-reverse space-y-reverse space-y-2 w-fit">
          {minimizedChats?.length
            ? minimizedChats?.map(({ id, type }) => {
              const chatInfo = getChatInfo(id, type);
              const avatar =
                type === "dm"
                  ? chatInfo?.avatar
                  : type === "group"
                    ? "/group-default.jpg"
                    : "/user-avatar.png";

              const chathasNewMess =
                type == "channel"
                  ? chatsStatus?.channel?.includes(`${id}`)
                    ? id
                    : false
                  : type == "group"
                    ? chatsStatus?.group?.includes(`${id}`)
                      ? id
                      : false
                    : type == "dm"
                      ? chatsStatus?.dm?.includes(
                        `dm_${[chatInfo?.id, user?.id].sort().join("_")}`
                      )
                        ? id
                        : false
                      : false;

              return (
                <MinimizedChat
                  key={id}
                  id={id}
                  type={type}
                  chatInfo={chatInfo}
                  avatar={avatar}
                  chathasNewMess={chathasNewMess}
                  handleMaximize={handleMaximize}
                />
              );
            })
            : null}
        </div>

        {/* New chat button */}
        {token ? (
          <button
            onClick={() => {
              setShowNewChatDialog((prev) => !prev);
              if (maxmizedWindowsCount == 1 && maximizedChats[0]) {
                setMaximizedChats([]);
              }
            }}
            className="relative flex items-center justify-center w-12 h-12 bg-primary-500 hover:bg-primary-600 rounded-full shadow-lg transition-colors"
          >
            <MessageSquare className="w-6 h-6 text-white" />
            {chatsStatus?.dm?.length ||
              chatsStatus?.channel?.length ||
              chatsStatus?.group?.length ? (
              <div className="absolute bottom-0 right-0 w-3 h-3 text-xs inline-flex font-medium bg-red-400 text-white rounded-full "></div>
            ) : null}
          </button>
        ) : null}
      </div>
    </div>
  );
}
