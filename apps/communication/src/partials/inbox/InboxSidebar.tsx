import React, { useState, useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { Inbox, CalendarClock, Trash2 } from "lucide-react";
import { ConversationItem, ScheduledConversation } from "../../lib/Sms";
import { useSelector } from "react-redux";
import { RootState } from "../../store/store";
import { Participant } from "./../../lib/Sms";

type Conversation = ConversationItem | ScheduledConversation;

interface InboxSidebarProps {
  msgSidebarOpen: boolean;
  setMsgSidebarOpen: (open: boolean) => void;
  selectedChat: Conversation | null;
  setSelectedChat: (chat: Conversation | null) => void;
  conversations: Conversation[];
  onLoadMore?: () => void;
  isLoading: boolean;
  setDetailsSidebarOpen: (open: boolean) => void;
  currentPage?: number;
  totalPages?: number;
}

export function isConversationItem(chat: Conversation): chat is ConversationItem {
  return !!chat && typeof chat === 'object' && 'participants' in chat;
}

function InboxSidebar({
  msgSidebarOpen,
  setMsgSidebarOpen,
  selectedChat,
  setSelectedChat,
  conversations,
  onLoadMore,
  isLoading,
  setDetailsSidebarOpen,
  currentPage = 1,
  totalPages = 1,
}: InboxSidebarProps) {
  const currentUser = useSelector((state: RootState) => state.auth.user);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const { pathname } = useLocation();
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Clear selected chat if it's no longer in conversations
  useEffect(() => {
    if (selectedChat) {
      const chatExists = conversations.some((conv) => {
        if (isConversationItem(selectedChat) && isConversationItem(conv)) {
          return selectedChat.conversationId === conv.conversationId;
        }
        if ("lastScheduledMessage" in selectedChat && "lastScheduledMessage" in conv) {
          return selectedChat.recipient?.id === conv.recipient?.id && selectedChat.sender?.id === conv.sender?.id;
        }
        return false;
      });

      if (!chatExists) {
        setSelectedChat(null);
      }
    }
  }, [conversations, selectedChat, setSelectedChat]);

  const filteredConversations = conversations.filter((conv: Conversation) => {
    let name;
    if (isConversationItem(conv)) {
      name = conv.participants?.find((p) => p.contactId !== currentUser?.id)?.name || ""
    } else {
      name = conv.recipient?.name || "";

    }

    const messageBody =
      "lastMessage" in conv
        ? conv.lastMessage?.body
        : conv.lastScheduledMessage?.body || "No Message";

    const matchesSearch =
      name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      messageBody.toLowerCase().includes(searchTerm.toLowerCase());

    // For Deleted view, only show conversations that are marked as deleted
    const hasDeletedMessages = pathname.includes("deleted")
      ? "isDeleted" in conv && conv.isDeleted
      : true;

    switch (activeFilter) {
      case "delivered":
        return (
          matchesSearch &&
          hasDeletedMessages &&
          (("lastMessage" in conv &&
            conv.lastMessage?.status === "delivered") ||
            ("lastScheduledMessage" in conv &&
              conv.lastScheduledMessage?.status === "scheduled"))
        );
      case "undelivered":
        return (
          matchesSearch &&
          hasDeletedMessages &&
          "lastMessage" in conv &&
          conv.lastMessage?.status !== "delivered"
        );
      default:
        return matchesSearch && hasDeletedMessages;
    }
  });
  const title = pathname.includes("scheduled")
    ? "Scheduled"
    : pathname.includes("deleted")
      ? "Deleted"
      : "Inbox";

  const icon = pathname.includes("scheduled") ? (
    <CalendarClock size={26} />
  ) : pathname.includes("deleted") ? (
    <Trash2 size={26} />
  ) : (
    <Inbox size={26} />
  );

  useEffect(() => {
    // Check on mount and when conversations change
    const checkLoadMore = () => {
      if (
        scrollContainerRef.current &&
        currentPage &&
        totalPages &&
        currentPage < totalPages &&
        !isLoading
      ) {
        const container = scrollContainerRef.current;
        const hasScrollbar = container.scrollHeight > container.clientHeight;

        if (!hasScrollbar) {
          onLoadMore?.();
        }
      }
    };

    checkLoadMore();
    // Add small delay to ensure DOM is fully rendered
    const timer = setTimeout(checkLoadMore, 100);
    return () => clearTimeout(timer);
  }, [conversations, currentPage, totalPages, isLoading]);

  // Initial check on mount
  useEffect(() => {
    if (
      scrollContainerRef.current &&
      currentPage &&
      totalPages &&
      currentPage < totalPages &&
      !isLoading
    ) {
      const container = scrollContainerRef.current;
      const hasScrollbar = container.scrollHeight > container.clientHeight;

      if (!hasScrollbar) {
        onLoadMore?.();
      }
    }
  }, []);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const { scrollTop, clientHeight, scrollHeight } = e.currentTarget;
    const isNearBottom = scrollHeight - scrollTop - clientHeight < 200;
    const hasNextPage =
      currentPage && totalPages ? currentPage < totalPages : true;

    if (isNearBottom && !isLoading && hasNextPage) {
      onLoadMore?.();
    }
  };

  const getAvatarSrc = (avatar: string | null | undefined) => {
    if (!avatar) {
      return "https://www.gravatar.com/avatar/?d=mp";
    }

    // Check if it's a full URL (starts with http or https)
    const isUrl = avatar.startsWith("http") || avatar.startsWith("https://");

    return isUrl ? avatar : `/${avatar}`;
  };

  return (
    <div
      id="messages-sidebar"
      className={`z-20 rounded-l-3xl md:w-auto md:static md:top-auto md:bottom-auto -mr-px md:translate-x-0 transition-transform duration-200 ease-in-out ${msgSidebarOpen ? "translate-x-0" : ""
        }`}
    >
      <div className="sticky top-16 rounded-l-3xl border bg-white dark:bg-[#151D2C] overflow-x-hidden overflow-y-auto no-scrollbar shrink-0 border-r border-gray-200 dark:border-gray-700/60 md:w-[18rem] xl:w-[20rem] h-[calc(100dvh-130px)]">
        <div className="p-3">
          <h1 className="my-2 flex items-center gap-2 font-semibold text-lg px-4 mb-4">
            {icon} {title}
          </h1>
          {/* Search */}
          <form className="relative pr-2">
            <label htmlFor="msg-search" className="sr-only">
              Search
            </label>
            <input
              id="msg-search"
              className="form-input w-full pl-9 border-0 rounded-full bg-[#EBF3FF] dark:bg-gray-700 dark:placeholder:text-gray-300"
              type="search"
              placeholder="Search…"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <button
              className="absolute cursor-default  right-5 top-1/2  -translate-y-1/2 group"
              aria-label="Search"
              type='button'

            >
              <svg
                className="shrink-0 fill-current text-gray-400   dark:text-gray-300 "
                width="16"
                height="16"
                viewBox="0 0 16 16"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path d="M7 14c-3.86 0-7-3.14-7-7s3.14-7 7-7 7 3.14 7 7-3.14 7-7 7zM7 2C4.243 2 2 4.243 2 7s2.243 5 5 5 5-2.243 5-5-2.243-5-5-5z" />
                <path d="M15.707 14.293L13.314 11.9a8.019 8.019 0 01-1.414 1.414l2.393 2.393a.997.997 0 001.414 0 .999.999 0 000-1.414z" />
              </svg>
            </button>
          </form>

          {/* Conversations List */}
          <div className="mt-4">
            {/* <div className="flex justify-around mb-3  gap-0 bg-mainBg dark:bg-gray-700 rounded-3xl p-2">
              <button
                onClick={() => setActiveFilter("all")}
                className={`px-4 w-[105px] py-1.5 rounded-full text-sm font-medium ${activeFilter === "all"
                  ? "bg-[#3B5998] text-white"
                  : "text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
                  }`}
              >
                All
              </button>
              <button
                onClick={() => setActiveFilter("delivered")}
                className={`px-4 w-[105px] py-1.5 rounded-full text-sm font-medium ${activeFilter === "delivered"
                  ? "bg-[#3B5998] text-white"
                  : "text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
                  }`}
              >
                Delivered
              </button>
              <button
                onClick={() => setActiveFilter("undelivered")}
                className={`px-4 w-[105px] py-1.5 rounded-full text-sm font-medium ${activeFilter === "undelivered"
                  ? "bg-[#3B5998] text-white"
                  : "text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
                  }`}
              >
                Undelivered
              </button>
            </div> */}

            <div className="flex justify-around mb-3  gap-0 bg-mainBg dark:bg-gray-700 rounded-3xl p-2">
              <button
                className={`cursor-default px-4  py-1.5 rounded-full text-sm font-medium  bg-[#3B5998] text-white
                  `}
              >
                All {title} Conversation
              </button>
            </div>

            <div
              className="overflow-y-auto custom-scrollbar"
              style={{ height: "calc(100vh - 350px)" }}
              onScroll={handleScroll}
              ref={scrollContainerRef}
            >
              {filteredConversations.length > 0 ? (
                <>
                  {filteredConversations.map((conversation) => {
                    return (
                      <button
                        key={
                          "conversationId" in conversation
                            ? `${conversation.conversationId}-${Math.random().toFixed(3)}`
                            : `${conversation.recipient?.id}-${conversation.sender?.id}`
                        }
                        className={`w-full text-left mb-1`}
                        onClick={() => {
                          setSelectedChat(conversation);
                          setMsgSidebarOpen(false);
                          setDetailsSidebarOpen(false);
                          // Dispatch event to clear message selection when changing conversations
                          window.dispatchEvent(
                            new CustomEvent("clearMessageSelection")
                          );
                        }}
                      >
                        <div
                          className={`flex flex-col items-center px-2 pt-2 rounded hover:bg-gray-100 dark:hover:bg-gray-800 ${selectedChat &&
                            (("contactId" in selectedChat &&
                              "contactId" in conversation &&
                              selectedChat?.contactId &&
                              selectedChat.contactId ===
                              conversation?.contactId) ||
                              ("recipientId" in selectedChat &&
                                "recipientId" in conversation &&
                                selectedChat?.recipientId &&
                                selectedChat.recipientId ===
                                conversation?.recipientId))
                            ? "bg-gray-100 dark:bg-gray-800"
                            : ""
                            }`}
                        >
                          {title === "Scheduled" && (
                            <CalendarClock
                              className="text-green-500 dark:text-green-400 self-start"
                              size={20}
                            />
                          )}
                          {title === "Deleted" && (
                            <Trash2
                              className="text-red-500 dark:text-red-400 self-start"
                              size={20}
                            />
                          )}

                          <div className="flex items-center w-[90%] ">
                            <img
                              className="w-8 h-8 rounded-full mr-2 "
                              src={getAvatarSrc(
                                "lastScheduledMessage" in conversation
                                  ? conversation.recipient?.avatar
                                  : conversation.participants?.find(
                                    (p) => p.contactId !== currentUser?.id
                                  )?.avatar
                              )}
                              alt={
                                "lastScheduledMessage" in conversation
                                  ? conversation.recipient?.name || "User"
                                  : conversation.participants?.find(
                                    (p) => p.contactId !== currentUser?.id
                                  )?.name ||
                                  "User"
                              }
                            />
                            <div className="grow">
                              <div className="flex items-center justify-between w-full ">
                                <div className="flex flex-col gap-1 w-full">
                                  <div className="w-full flex justify-between">
                                    {title === "Scheduled" && (
                                      <span className="text-green-500 dark:text-green-400 text-xs font-semibold">
                                        Scheduled
                                      </span>
                                    )}
                                    {title === "Deleted" && (
                                      <span className="text-red-500 dark:text-red-400 text-xs font-semibold">
                                        Deleted
                                      </span>
                                    )}
                                  </div>
                                  <div className="flex justify-between">
                                    <span
                                      className={`font-semibold text-sm ${"participants" in conversation &&
                                        !(
                                          conversation.participants as Participant[]
                                        )?.some(
                                          (p) => p.contactId === currentUser?.id
                                        )
                                        ? "text-blue-600 dark:text-blue-400"
                                        : ""
                                        }`}
                                    >
                                      {"participants" in conversation
                                        ? (() => {
                                          const participants =
                                            (conversation.participants as Participant[]) ||
                                            [];
                                          const currentUserParticipant =
                                            participants.find(
                                              (p) =>
                                                p.contactId ===
                                                currentUser?.id
                                            );

                                          if (currentUserParticipant) {
                                            // Show other participant's name
                                            const otherParticipant =
                                              participants.find(
                                                (p) =>
                                                  p.contactId !==
                                                  currentUser?.id
                                              );
                                            return (
                                              otherParticipant?.name ||
                                              "Unknown User"
                                            );
                                          } else {
                                            // Show all participants' names
                                            return (
                                              participants
                                                .map((p) => p.name)
                                                .join(", ") || "Unknown User"
                                            );
                                          }
                                        })()
                                        : conversation.sender.id === currentUser?.id ? conversation.recipient?.name || "Unknown User" :
                                          `${conversation.sender?.name}, ${conversation.recipient?.name}`}
                                    </span>
                                    <span className="text-black dark:text-gray-300 text-xs font-semibold">
                                      {new Date(
                                        "lastScheduledMessage" in conversation
                                          ? conversation.lastScheduledMessage
                                            ?.scheduledFor
                                          : conversation.lastMessage?.sentAt ||
                                          Date.now()
                                      ).toLocaleTimeString([], {
                                        hour: "numeric",
                                        minute: "2-digit",
                                        hour12: true,
                                      })}
                                    </span>
                                  </div>
                                </div>
                              </div>
                              <div className="text-xs text-gray-500 mt-2 dark:text-gray-400 truncate border-b pb-4 dark:border-gray-600">
                                {"lastMessage" in conversation &&
                                  conversation.lastMessage?.body
                                  ? `${conversation.lastMessage.body.slice(0, 35)}...`
                                  : "lastScheduledMessage" in conversation &&
                                    conversation.lastScheduledMessage?.body
                                    ? `${conversation.lastScheduledMessage.body.slice(0, 35)}...`
                                    : "No message"}
                              </div>
                            </div>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                  {currentPage && totalPages && currentPage < totalPages && (
                    <div className="sticky bottom-0 bg-white dark:bg-[#151D2C] py-2">
                      <div className="flex justify-center">
                        <button
                          onClick={() => onLoadMore?.()}
                          disabled={isLoading}
                          className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 transition-colors"
                        >
                          {isLoading ? "Loading..." : "Load More"}
                        </button>
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div className="text-center py-8 text-gray-500 dark:text-gray-300">
                  No conversations found
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default InboxSidebar;