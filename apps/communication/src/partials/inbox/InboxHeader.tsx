import React, { useState, useEffect, Dispatch, SetStateAction } from "react";
import {
  Clock,
  EllipsisVertical,
  PhoneCall,
  Copy,
  Trash2,
  RefreshCw,
  Clock3,
} from "lucide-react";
import { UseCall } from "host/call-context";
import { useNavigate } from "react-router-dom";
import {
  ConversationItem,
  Participant,
  ScheduledConversation,
} from "../../lib/Sms";
import { useSelector } from "react-redux";
import { RootState } from "../../store/store";
import showToast from "@rofodio/utils/show-toast";

type ConversationType = ConversationItem | ScheduledConversation;

function isConversationItem(chat: ConversationType): chat is ConversationItem {
  return "participants" in chat;
}

function isScheduledConversation(
  chat: ConversationType
): chat is ScheduledConversation {
  return "lastScheduledMessage" in chat;
}

interface InboxHeaderProps {
  msgSidebarOpen: boolean;
  setMsgSidebarOpen: Dispatch<SetStateAction<boolean>>;
  selectedChat: ConversationType | null;
  setDetailsSidebarOpen: Dispatch<SetStateAction<boolean>>;
  selectedMessages: string[];
  setSelectedMessages: Dispatch<SetStateAction<string[]>>;
  showCancel: boolean;
  setShowCancel: Dispatch<SetStateAction<boolean>>;
  messages: {
    data?: any[];
    count?: number;
    total?: number;
    totalPages?: number;
    currentPage?: number;
  };
  isForDeletedPage?: boolean;
  isForSchedulePage?: boolean;
  setIsDeleteModalOpen: Dispatch<SetStateAction<boolean>>;
  setIsRestoreModalOpen?: Dispatch<SetStateAction<boolean>>;
  handleOpenScheduleModal: (reschedule: boolean) => void;
  currentuserId?: string;
}

function InboxHeader({
  msgSidebarOpen,
  setMsgSidebarOpen,
  selectedChat,
  setDetailsSidebarOpen,
  selectedMessages,
  setSelectedMessages,
  showCancel,
  setShowCancel,
  messages,
  isForDeletedPage = false,
  isForSchedulePage = false,
  setIsDeleteModalOpen,
  setIsRestoreModalOpen,
  handleOpenScheduleModal,
  currentuserId,
}: InboxHeaderProps) {
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [isThirdParty, setIsThirdParty] = useState(false);
  const navigate = useNavigate();
  const handleDropdownClick = (dropdownName: string) => {
    if (activeDropdown === dropdownName) {
      setActiveDropdown(null);
    } else {
      setActiveDropdown(dropdownName);
    }
  };
  const { user } = useSelector((state: RootState) => state.auth);
  useEffect(() => {
    const handleClickOutside = () => {
      setActiveDropdown(null);
    };
    document.addEventListener("click", handleClickOutside);
    return () => {
      document.removeEventListener("click", handleClickOutside);
    };
  }, []);

  const handleSwitchCancel = () => {
    setShowCancel(true);
    setSelectedMessages([]);
  };

  useEffect(() => {
    if (selectedChat) isThirdPartyParticipant(selectedChat);
  }, [selectedChat]);

  const { initiateCall } = UseCall() as {
    initiateCall: (phone: string) => void;
  };
  const handleCallClick = (e: React.MouseEvent, contact: ConversationType) => {
    e.stopPropagation();
    let currentContact;
    if (isConversationItem(contact)) {
      currentContact = contact.participants.find(
        (p) => p.contactId !== currentuserId
      )?.phoneNumber;
    } else {
      currentContact = contact.recipient?.phone;
    }
    // const phone = isConversationItem(contact) ? contact.phoneNumber : contact.phone;
    initiateCall(currentContact || "");
  };

  const getAvatarSrc = (selectedChat: ConversationType) => {
    let avatar;
    if (isConversationItem(selectedChat)) {
      avatar = selectedChat.participants.find(
        (p) => p.contactId !== currentuserId
      )?.avatar;
    } else {
      avatar = selectedChat.recipient?.avatar;
    }

    if (!avatar) {
      return "https://www.gravatar.com/avatar/?d=mp";
    }

    // Check if it's a full URL (starts with http or https)
    const isUrl = avatar.startsWith("http://") || avatar.startsWith("https://");

    return isUrl ? avatar : `/${avatar}`;
  };

  const showContactOptions = () =>{
    if (selectedChat && (isConversationItem(selectedChat)) && isThirdParty){
      return false
    } 
    
    if(selectedChat && (isScheduledConversation(selectedChat)) && selectedChat.sender?.id !== currentuserId) {
      return false
    }  

    if( selectedChat && (isConversationItem(selectedChat))){
      const otherUser =  selectedChat.participants.find(p=>p.contactId !== currentuserId)
      return otherUser?.model === "Contact"
    } else if ( selectedChat && (isScheduledConversation(selectedChat))){
      return selectedChat.recipient?.model === "Contact"
    }

    return true
  }


  const isThirdPartyParticipant = (selectedChat: ConversationType) => {
    const isThirdParty =
      Array.isArray((selectedChat as ConversationItem).participants) &&
      (selectedChat as any).participants.some(
        (participant: Participant) => participant.contactId === currentuserId
      );
    setIsThirdParty(!isThirdParty);
    return !isThirdParty;
  };

  const renderNamesAndNumbers = () => {
    if (!selectedChat) return null;

    const getParticipantLabel = (model: string | undefined) => {
      if (model === "User") return "employee";
      if (model === "Contact" || model === "DirectNumber")
        return "external partie";
      return "unknown";
    };

    const getDisplayNameAndRoles = (
      chat: ConversationType,
      isThirdParty: boolean
    ) => {
      if (!isConversationItem(chat)) {
        if (chat.sender?.id === currentuserId) {
          return chat.recipient?.name || "Unknown User";
        } else {
          const convNames = `${chat.sender?.name}, ${chat.recipient?.name}`;
          return convNames || "Unknown User";
        }
      }

      if (isThirdParty) {
        return chat.participants.slice(0, 2).map((p, index) => (
          <span key={p.contactId || index}>
            {p.name}
            <span className="ml-1 text-xs text-gray-400">
              ({getParticipantLabel(p.model)})
            </span>
            {index === 0 && ", "}
          </span>
        ));
      }

      const other = chat.participants.find(
        (p) => p.contactId !== currentuserId
      );
      return (
        <>
          {other?.name || "Unknown User"}
          <span className="ml-1 text-xs text-gray-400">
            ({getParticipantLabel(other?.model)})
          </span>
        </>
      );
    };

    const getPhoneNumbers = (chat: ConversationType, isThirdParty: boolean) => {
      if (!isConversationItem(chat)) {
        if (chat.sender?.id === currentuserId) {
          return chat.recipient?.phone || "Unknown Number";
        } else {
          const convPhones = `${chat.sender?.phoneNumber}, ${chat.recipient?.phone}`;
          return convPhones || "Unknown Number";
        }
      }
      if (isThirdParty) {
        const phones = chat.participants
          .slice(0, 2)
          .map((p) => p.phoneNumber || "Unknown Number");
        return phones.join(" , ");
      }

      return (
        chat.participants.find((p) => p.contactId !== currentuserId)
          ?.phoneNumber || "Unknown Number"
      );
    };

    const isHighlight =
      (isConversationItem(selectedChat) && isThirdParty) ||
      (!isConversationItem(selectedChat) &&
        selectedChat.sender?.id !== currentuserId);
    const displayName = getDisplayNameAndRoles(selectedChat, isThirdParty);
    const phoneNumbers = getPhoneNumbers(selectedChat, isThirdParty);

    return (
      <span
        className={`ml-2 font-semibold capitalize ${
          isHighlight ? "text-blue-600 dark:text-blue-400" : ""
        }`}
      >
        {displayName}
        <span className="text-gray-400 text-light text-xs ml-4">
          &#40;{phoneNumbers}&#41;
        </span>
      </span>
    );
  };

  if (!selectedChat) return null;

  return (
    <div className="sticky top-16 z-50">
      <div className="flex items-center justify-between before:absolute before:inset-0 before:backdrop-blur-md before:bg-gray-50/90 dark:before:bg-[#151D2C]/90 before:-z-10 border-b border-gray-200 dark:border-gray-700/60 px-4 sm:px-6 md:px-5 min-h-16 flex-wrap">
        <div className="flex items-center">
          <button
            className="md:hidden text-gray-400 hover:text-gray-500 dark:text-gray-300 mr-4"
            onClick={() => setMsgSidebarOpen(!msgSidebarOpen)}
            aria-controls="sms-messages-sidebar"
            aria-expanded={msgSidebarOpen}
          >
            <span className="sr-only">Close sidebar</span>
            <svg
              className="w-6 h-6 fill-current"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path d="M10.7 18.7l1.4-1.4L7.8 13H20v-2H7.8l4.3-4.3-1.4-1.4L4 12z" />
            </svg>
          </button>
          <img
            className="rounded-full border-2 border-white dark:border-gray-800 box-content w-10 h-10"
            src={getAvatarSrc(selectedChat)}
            width="32"
            height="32"
            alt="User"
          />

          {renderNamesAndNumbers()}
        </div>
        {!showCancel ? (
          <div className="flex relative ml-auto">
            {(!isThirdParty || isForSchedulePage) && (
              <>
                {!isForDeletedPage && (
                  <div className="relative">
                    <div
                      className="flex gap-1 shrink-0 p-1.5 mx-1 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 rounded-3xl"
                      onClick={(e) => {
                        e.stopPropagation();
                      }}
                    >
                      <PhoneCall
                        className="text-[#31941E] w-5 h-5 cursor-pointer"
                        onClick={(e) => handleCallClick(e, selectedChat)}
                      />
                    </div>
                  </div>
                )}

                <div className="relative">
                  <div
                    className="flex gap-1 shrink-0 p-1.5 mx-1 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 rounded-3xl"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleOpenScheduleModal(false);
                    }}
                  >
                    <Clock size={19} />
                  </div>
                </div>

                <div className="relative">
                  <div
                    className="flex gap-1 shrink-0 p-1.5 mx-1 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 rounded-3xl"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDropdownClick("more");
                    }}
                  >
                    <EllipsisVertical size={19} />
                  </div>
                  {activeDropdown === "more" && (
                    <div className="absolute right-0 top-full mt-1 bg-gray-50 border border-gray-200 dark:border-gray-600 dark:bg-gray-900 shadow-lg  w-40 z-50 rounded-2xl overflow-hidden text-center">
                      {showContactOptions() && (
                        <>
                          <div
                            className="px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer"
                            onClick={() => {
                              setDetailsSidebarOpen(true);
                            }}
                          >
                            Details
                          </div>

                          <div
                            className="px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer"
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate(
                                `/communication/contacts/${
                                  isConversationItem(selectedChat)
                                    ? selectedChat.participants.find(
                                        (p) => p.contactId !== currentuserId
                                      )?.contactId
                                    : selectedChat.recipient?.id
                                }`
                              );
                            }}
                          >
                            Edit Contact
                          </div>
                        </>
                      )}
                      <div
                        className="px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer"
                        onClick={handleSwitchCancel}
                      >
                        select sms
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        ) : (
          <div className="flex items-center gap-3">
            {selectedMessages?.length === 1 && isForSchedulePage && (
              <Clock3
                size={20}
                className="cursor-pointer text-primary-700 dark:text-primary-300"
                onClick={() => {
                  handleOpenScheduleModal(true);
                }}
              />
            )}
            {selectedMessages?.length === 1 && !isForDeletedPage && (
              <Copy
                size={20}
                className="cursor-pointer"
                onClick={() => {
                  const [messageId] = selectedMessages[0].split("-");
                  const message = messages?.data?.find(
                    (m) => m._id === messageId
                  );
                  if (message) {
                    navigator.clipboard.writeText(message.messageBody);
                  }
                  setShowCancel(false)
                  showToast("Message is copied successfuly.", "success");
                }}
              />
            )}
            {selectedMessages?.length > 0 && user?.isWorkspaceAdmin && !isForDeletedPage && (
              <Trash2
                size={20}
                className="cursor-pointer text-red-500"
                onClick={() => {
                  setIsDeleteModalOpen(true);
                }}
              />
            )}
            {selectedMessages?.length > 0 &&
              isForDeletedPage &&
              (() => {
                // Get the selected message and its current recipient
                // console.log({selectedMessages})
                const [messageId, recipientId] = selectedMessages[0].split("-");
                const selectedMessage = messages?.data?.find(
                  (msg) => msg._id === messageId
                );
                const recipi = selectedMessage.recipients.find((r: any) =>
                  r?.id ? r.id === recipientId : r.phoneNumber === recipientId
                );
                const currentRecipient = recipi && {
                  id: recipientId,
                  phoneNumber: recipi?.phoneNumber
                    ? recipi.phoneNumber
                    : recipientId,
                  isDeleted: recipi.isDeleted,
                };

                // console.log({ recipi,currentRecipient });

                // Show different buttons based on deletion status
                if (currentRecipient?.isDeleted) {
                  return (
                    <>
                      <button
                        className="border border-gray-200 rounded-full py-2 px-5 text-primary-800 dark:text-primary-400 flex gap-2 items-center bg-primary-50/30 dark:bg-transparent dark:border-gray-500 dark:hover:bg-gray-700 dark:hover:text-primary-100"
                        onClick={() => {
                          setIsRestoreModalOpen?.(true);
                        }}
                      >
                        <RefreshCw size={18} />
                        Restore
                      </button>
                      <button
                        className="border border-gray-200 rounded-full py-2 px-5 text-red-800 dark:text-red-400 flex gap-2 items-center bg-red-50/30 dark:bg-transparent dark:border-gray-500 dark:hover:bg-gray-700 dark:hover:text-red-100"
                        onClick={() => {
                          setIsDeleteModalOpen(true);
                        }}
                      >
                        <Trash2 size={18} />
                        Delete
                      </button>
                    </>
                  );
                } else {
                  return (
                    <Trash2
                      size={20}
                      className="cursor-pointer text-red-500"
                      onClick={() => {
                        setIsDeleteModalOpen(true);
                      }}
                    />
                  );
                }
              })()}

            <button
              className="border border-gray-200 rounded-full py-2 px-5 text-red-600 dark:text-red-400 dark:border-gray-500 dark:hover:bg-gray-700 dark:hover:text-red-100"
              onClick={() => {
                setShowCancel(false);
                setSelectedMessages([]);
              }}
            >
              Cancel
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default InboxHeader;
