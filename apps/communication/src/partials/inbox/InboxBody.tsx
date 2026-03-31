import React, { useEffect, useRef, useState } from "react";
import { ArrowDown, MailOpen } from "lucide-react";

import { formatTime } from "@rofodio/utils/utils";
import { ConversationItem, Participant, SMS, ScheduledConversation, ScheduledSMS } from "../../lib/Sms";

interface InboxBodyProps {
  detailsSidebarOpen: boolean;
  selectedChat: {
    participants?:Participant[];
    contactId?: string;
    recipient?: {id: string};
    sender?: {id: string};
  } | null;
  selectedMessages: string[];
  setSelectedMessages: (messages: string[]) => void;
  showCancel: boolean;
  messages: {
    data?: Array<SMS | ScheduledSMS | ConversationItem>;
    success?: boolean;
    message?: string;
    error?: string;
  };
  isForDeletedPage?: boolean;
  isForSchedulePage?: boolean;
  onNearTop?: () => Promise<void>;
  isLoading?: boolean;
}

function InboxBody({
  detailsSidebarOpen,
  selectedChat,
  selectedMessages,
  setSelectedMessages,
  showCancel,
  messages,
  isForDeletedPage = false,
  isForSchedulePage = false,
  onNearTop,
  isLoading = false,
}: InboxBodyProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [showScrollButton, setShowScrollButton] = useState(false);
  const [isLoadingOld, setIsLoadingOld] = useState(false);
  // const [isThirdParty, setIsThirdParty] = useState(false);
  const currentUserId = JSON.parse(localStorage.getItem("user") || "{}").id;

  function scrollToBottom() {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    setShowScrollButton(false);
  }

  useEffect(() => {
    const container = containerRef.current;
    if (container) {
      let isLoading = false;

      const handleScroll = () => {
        const scrollTop = Math.abs(container.scrollTop);
        const scrollHeight = container.scrollHeight;
        const clientHeight = container.clientHeight;

        // Existing scroll button logic
        const isAtBottom = scrollTop < 50;
        setShowScrollButton(!isAtBottom);
        const percentageScrolled =
          (scrollTop / (scrollHeight - clientHeight)) * 100;

        if (!isLoading && percentageScrolled > 80) {
          isLoading = true;
          setIsLoadingOld(true);
          onNearTop?.()
            .then(() => {
              setTimeout(() => {
                isLoading = false;
                setIsLoadingOld(false);
              }, 1000);
            })
            .catch(() => {
              isLoading = false;
              setIsLoadingOld(false);
            });
        }
      };

      container.addEventListener("scroll", handleScroll);
      return () => container.removeEventListener("scroll", handleScroll);
    }
  }, [onNearTop]);

  useEffect(() => {
    // if (!isLoadingOld) {
    scrollToBottom();
    // }
    // if (selectedChat) isThirdPartyParticipant(selectedChat);
  }, [selectedChat]);

  function isScheduledSMS(msg: SMS | ScheduledSMS): msg is ScheduledSMS {
    return 'sendAt' in msg;
  }

  // const isThirdPartyParticipant = (selectedChat: any) => {
  //   const isThirdParty = Array.isArray((selectedChat as ConversationItem).participants) ?
  //     (selectedChat as any).participants.some((participant: Participant) => participant.contactId === currentUserId)
  //     : (selectedChat as ScheduledConversation).sender.id === currentUserId

  //   setIsThirdParty(!isThirdParty)
  //   return !isThirdParty;
  // }

  function filterMessages(
    messages: { 
      data?: Array<SMS | ScheduledSMS | ConversationItem>;
      success?: boolean;
      message?: string;
      error?: string;
    },
    isForDeletedPage: boolean
  ): Array<SMS | ScheduledSMS> {
    if (messages.success === false || !messages?.data || !selectedChat) {
      return [];
    }
    
    // First filter out any ConversationItem types since they don't represent actual messages
    const filteredData = messages.data.filter(
      (msg): msg is SMS | ScheduledSMS => 
        !('lastMessage' in msg) // ConversationItem has lastMessage property
    );
    
    return filteredData.filter((msg) => {
      if (isForSchedulePage) {
        if (isScheduledSMS(msg)) {
          return Array.isArray(msg.recipients) 
            ? msg.recipients.some(r => 'id' in r && r.id === selectedChat.recipient?.id)
            : false;
        }
        return false;
      } else if (isForDeletedPage) {
        return true;
      } else {
        if (!isScheduledSMS(msg)) {
          const recipient = msg.recipients?.find(r => 
            ('id' in r && r.id === selectedChat.contactId) ||
            ('phoneNumber' in r && r.phoneNumber === selectedChat.contactId)
          );
          return !recipient?.isDeleted;
        }
        return false;
      }
    });
  }

  function renderMessage(msg: SMS | ScheduledSMS) {
    if (!selectedChat) return null;
    
    const senderId = isScheduledSMS(msg) 
      ? msg.sender && '_id' in msg.sender
        ? msg.sender._id
        : ''
      : msg.sender && '_id' in msg.sender
        ? msg.sender._id
        : '';
    const isCurrentUser = senderId === currentUserId;

    let messageId;
    if (isForSchedulePage && isScheduledSMS(msg)) {
      const recipient = Array.isArray(msg.recipients)
        ? msg.recipients.find(r => 
            'id' in r && 
            r.id === selectedChat.recipient?.id
          )
        : null;
      messageId = recipient && 'id' in recipient 
        ? `${msg._id}-${recipient.id}`
        : msg._id;
    } else if (!isScheduledSMS(msg)) {
      const recipient = msg.recipients?.find(r => 
        ('id' in r && r.id === selectedChat.contactId) ||
        ('phoneNumber' in r && r.phoneNumber === selectedChat.contactId)
      );
      const recipientIds = recipient 
        ? 'id' in recipient 
          ? recipient.id 
          : recipient.phoneNumber
        : '';
      messageId = `${msg._id}-${recipientIds}`;
    } else {
      messageId = msg._id;
    }
    return (
      <div key={msg._id} className="w-full flex gap-2">
        {showCancel && (
          <div className="flex-shrink-0 pt-4">
            {isForSchedulePage ? (
              <input
                type="checkbox"
                checked={selectedMessages.includes(messageId)}
                onChange={(e) => {
                  if (e.target.checked) {
                    setSelectedMessages([...selectedMessages, messageId]);
                  } else {
                    setSelectedMessages(
                      selectedMessages.filter((id) => id !== messageId)
                    );
                  }
                }}
                className="w-4 h-4 rounded border-gray-300"
              />
            ) : isCurrentUser ? (
              (() => {
                const chatRecipient = selectedChat.participants &&  selectedChat.participants.find(p=> p.contactId !== currentUserId)
                const currentRecipient = msg?.recipients?.find(r => 
                  ('id' in r && r.id === chatRecipient?.contactId) ||
                  ('phoneNumber' in r && r.phoneNumber === chatRecipient?.contactId)
                );
                if (currentRecipient) {
                  const messageId = `${msg._id}-${
                    currentRecipient && '_id' in currentRecipient ? currentRecipient._id :
                    currentRecipient && 'id' in currentRecipient ? currentRecipient.id :
                    currentRecipient?.phoneNumber || ''
                  }`;
                  return (
                    <input
                      type="checkbox"
                      checked={selectedMessages.includes(messageId)}
                      onChange={(e) => {
                        const newSelection = e.target.checked
                          ? [...selectedMessages, messageId]
                          : selectedMessages.filter((id) => id !== messageId);

                        setSelectedMessages(newSelection);
                      }}
                      className="w-4 h-4 rounded border-gray-300"
                    />
                  );
                }
                return null;
              })()
            ) : null}
          </div>
        )}
        <div
          className={`flex-grow flex ${isCurrentUser ? "justify-end" : "justify-start"
            }`}
        >
          <div
            className={`w-fit  flex flex-col text-gray-800 dark:text-gray-100 pt-3 pb-3 mb-5 space-y-3
            px-4 rounded-[30px] 
          ${
            (msg.recipients?.find(r =>
              ('id' in r && selectedChat?.participants && r.id === selectedChat?.participants.find(p => p.contactId !== currentUserId)?.contactId) ||
              ('phoneNumber' in r && selectedChat?.participants && r.phoneNumber === selectedChat?.participants.find(p => p.contactId !== currentUserId)?.contactId)
            ) as any)?.isDeleted
              ? `bg-gray-50 border-2 border-red-200 dark:bg-gray-900 dark:border-red-800 
             ${isCurrentUser ? "rounded-br-none" : "rounded-bl-none"}`
                : isForSchedulePage
                  ? "bg-white border-2 border-green-200 dark:bg-gray-900 dark:border-green-800"
                  : isCurrentUser
                    ? "rounded-br-none bg-primary-50 dark:bg-gray-900"
                    : "rounded-bl-none dark:bg-gray-400 bg-white border border-gray-200 dark:border-gray-500 dark:bg-opacity-70"
              } mb-1`}
          >
            <div className="flex flex-wrap items-center justify-between">
              <span
                className={`font-medium text-[16px] shrink-0 pr-5 ${isCurrentUser
                    ? "dark:text-gray-200"
                    : "dark:text-gray-200 text-gray-900"
                  } capitalize`}
              >
                {
                typeof msg.sender?.name === "object"
                ? `${msg.sender.name.first} ${msg.sender.name.last}`
                :
                msg.sender?.name
                  ? msg.sender.name
                    : "Unknown Sender"}
              </span>
              <div className="flex items-center gap-2">
                <span
                  className={`text-[11px] shrink-0 ${isForSchedulePage
                      ? "text-green-600"
                      : isCurrentUser
                        ? "text-gray-700 dark:text-gray-200"
                        : "dark:text-gray-200 text-gray-700"
                    }`}
                >
                {isScheduledSMS(msg)
                  ? `Scheduled at ${formatTime(new Date(msg.sendAt).toString())}`
                  : 'createdAt' in msg 
                    ? formatTime(new Date(msg.createdAt).toString())
                    : ''}
                </span>
                {!isScheduledSMS(msg) && isCurrentUser && (
                  (() => {
                    const chatRecipient = selectedChat.participants?.find(p => p.contactId !== currentUserId);
                    const recipientStatus = msg.recipients?.find(r => 
                      ('id' in r && r.id === chatRecipient?.contactId) ||
                      ('phoneNumber' in r && r.phoneNumber === chatRecipient?.contactId)
                    )?.status;
                    
                    switch(recipientStatus) {
                      case 'sent':
                        return <span className="text-primary-500 text-sm">✓</span>;
                      case 'delivered':
                        return <span className="text-green-500 text-sm">✓✓</span>;
                      case 'pending':
                        return <span className="text-gray-500 text-sm">🕒</span>;
                      case 'failed':
                        return <span className="text-red-500 text-sm">✕</span>;
                      default:
                        return null;
                    }
                  })()
                )}
              </div>
            </div>
            <span className="flex flex-col">
              {msg.mediaUrls?.length > 0 && (
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {msg.mediaUrls.map((url, index) => (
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
                className={`pr-5 text-[16px] whitespace-pre-line ${!isCurrentUser ? "dark:text-gray-200 text-gray-900" : ""
                  }`}
              >
                {msg.messageBody}
                {/* {msg.isDeleted && (
                    <span className="text-red-500 text-xs block mt-1">
                      Deleted
                    </span>
                  )} */}
              </span>
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="grow flex flex-col">
      <div
        ref={containerRef}
        className={`grow custom-scrollbar px-4 sm:px-6 md:px-5 py-6 flex flex-col-reverse overflow-y-auto transition-all duration-300 ${detailsSidebarOpen ? "pr-1/2" : ""
          } ${!selectedChat ? "h-screen" : ""} `}
        style={{ maxHeight: "calc(100vh - 270px)" }}
      >
        <div ref={messagesEndRef} />
        {showScrollButton ? (
          <button
            onClick={scrollToBottom}
            className="absolute bottom-2 right-4 transition-all duration-200 ease-in-out p-1 shrink-0 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700/60 hover:border-gray-300 dark:hover:border-gray-600 shadow-sm ml-2"
          >
            <ArrowDown size={20} className="cursor-pointer text-primary-500" />
          </button>
        ) : null}

        {messages.success === false && messages.message && (
          <div className="w-full p-4 bg-red-100 dark:bg-red-900/30 rounded-lg border border-red-200 dark:border-red-800 mb-4">
            <div className="text-red-700 dark:text-red-300 font-medium text-center">
              {messages.message}
            </div>
            {messages.error && (
              <div className="text-xs mt-2 text-red-600 dark:text-red-400 text-center">
                Error: {messages.error}
              </div>
            )}
          </div>
        )}
        
        {selectedChat ? (
          isLoading ? (
            Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="w-full flex justify-end animate-pulse">
                <div className="w-fit flex flex-col pt-3 pb-3 mb-5 space-y-3 px-4 rounded-[30px] bg-gray-100 dark:bg-gray-800 rounded-br-none">
                  <div className="flex flex-wrap items-center justify-between">
                    <div className="h-4 w-32 bg-gray-200 dark:bg-gray-700 rounded"></div>
                    <div className="h-3 w-20 bg-gray-200 dark:bg-gray-700 rounded"></div>
                  </div>
                  <div className="flex flex-col">
                    <div className="h-4 w-full bg-gray-200 dark:bg-gray-700 rounded"></div>
                    <div className="h-4 w-3/4 mt-2 bg-gray-200 dark:bg-gray-700 rounded"></div>
                  </div>
                </div>
              </div>
            ))
          ) : (
            filterMessages(messages, isForDeletedPage).map((msg) =>
              renderMessage(msg)
            )
          )
        ) : null}

        {!selectedChat ? (
          <div className="min-h-full w-full flex flex-col justify-center items-center py-12 ">
            <div className="w-28 h-28 rounded-full bg-[#EEF1FF] dark:bg-[#EEF1FF]/90   flex items-center justify-center mb-4 shrink-0">
              <MailOpen size={70} className="text-[#3B5998]" />
            </div>
            <h1 className="text-[#4A4A4A] dark:text-gray-400 text-xl">
              Select an item to read
            </h1>
          </div>
        ) : null}
      </div>
    </div>
  );
}

export default InboxBody;
