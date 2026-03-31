import React, { useState, useRef, useEffect } from "react";
import useClickOutside from "../../../hooks/useClickOutside";
import {
  X,
  Minus,
  Paperclip,
  Phone,
  Video,
  Users,
  Forward,
  CheckCheck,
  Check,
} from "lucide-react";
import AttachmentsSidebar from "../AttachmentsSidebar";
import MessagesFooter from "../MessagesFooter";
import { useSelector, useDispatch } from "react-redux";
import { useVideoCall } from "../../../context/VideoCallContext";
import {
  getFileIcon,
  isImageFile,
  formatMessageTime,
  formatTime,
} from "@rofodio/utils/utils";

import FullScreenImage from "@rofodio/ui/full-screen-image";
import ForwardModal from "../models/ForwardModal";
import socket from "@rofodio/utils/socket-service";
import showToast from "@rofodio/utils/show-toast";
import AttachModal from "../models/AttachModal";
import {
  updateMessage,
  deleteMessage,
  pinMessage,
  setActiveChat,
  setActiveChatAndSync
} from "@rofodio/store/chats-slice";
import EditMessageModal from "../models/EditMessageModal";
import PinMessageModal from "../models/PinMessageModal";
import { Tooltip } from "@heroui/react";
import ConfirmationModal from "@rofodio/ui/confirmation-modal";
import PinnedMesaages from "../PinnedMesaages";
import { AppDispatch, RootState } from "../../../store/Store";
import { Chat, ChatInfo, ChatTypes, Message } from "@rofodio/types/messages";
import { User } from "@rofodio/types/auth";
import { formatMessageContent, getChatLoadInfo } from "@rofodio/utils/messages";
import MsgSettingsMenu from "../MsgSettingsMenu";

interface MaximizedChatProps {
  id: string;
  type: ChatTypes;
  chatInfo: ChatInfo | null | undefined;
  chatMessages: Message[];
  getChatInfo: (chatId: string, type: ChatTypes) => ChatInfo | undefined;
  loadInfo: ChatInfo | null;
  name: string;
  messagesEndRef: any;
  minimizedChats: Chat[];
  maximizedChats: Chat[];
  setMinimizedChats: React.Dispatch<React.SetStateAction<Chat[]>>;
  setMaximizedChats: React.Dispatch<React.SetStateAction<Chat[]>>;
  fetchMessages: (chatId: string, type: ChatTypes, page: number) => void;
  handleMaximize: (chatId: string, type: ChatTypes) => void;
}

export default function MaximizedChat({
  id,
  type,
  chatInfo,
  chatMessages,
  loadInfo,
  name,
  messagesEndRef,
  minimizedChats,
  maximizedChats,
  setMinimizedChats,
  setMaximizedChats,
  fetchMessages,
  handleMaximize,
  getChatInfo
}: MaximizedChatProps) {
  const dispatch = useDispatch<AppDispatch>();

  const [fullScreenImage, setFullScreenImage] = useState<string | null>(null);
  const [msgReplyingTo, setMsgReplyingTo] = useState<Message | null>(null);
  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null);
  const [showForwardModal, setShowForwardModal] = useState(false);

  const [isPinModalOpen, setIsPinModalOpen] = useState(false);
  const [selectedMessageToPin, setSelectedMessageToPin] =
    useState<Message | null>(null);

  const { user, users } = useSelector((state: RootState) => state.auth);
  const [attachmentsSidebarOpen, setAttachmentsSidebarOpen] = useState<
    "attachments" | "files" | ""
  >("");
  const { callAccepted, callEnded, callUser } = useVideoCall();
  const menuRef = useRef(null);
  const [open, setIsopen] = useState<string[] | null>([]);
  const { channels, groups, activeChat, messages, chatLoadInfo } = useSelector(
    (state: RootState) => state.chats
  );

  const [isSettingsMenuOpen, setIsSettingsMenuOpen] = useState("");
  const settingsMenuRef = useRef<HTMLDivElement>(null);

  // Use the custom hook to handle clicks outside the settings menu
  useClickOutside(settingsMenuRef, () => {
    if (isSettingsMenuOpen) {
      setIsSettingsMenuOpen("");
    }
  });
  const [isAttachModalOpen, setIsAttachModalOpen] = useState(false);
  const [seenListOpened, setSeenListOpened] = useState<Message | null>(null);
  const seenListRef = useRef<HTMLDivElement>(null);

  // Use the custom hook to handle clicks outside the seen list
  useClickOutside(seenListRef, () => {
    if (seenListOpened) {
      setSeenListOpened(null);
    }
  });

  const [isMsgEditModalOpen, setIsMsgEditModalOpen] = useState(false);

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [messageToDelete, setMesageToDelete] = useState<Message | null>(null);

  // Add useEffect to scroll to bottom when messages change
  useEffect(() => {
    if (messagesEndRef.current[id]) {
      messagesEndRef.current[id].scrollIntoView({ behavior: "smooth" });
    }
  }, [chatMessages, id]);

  const handleCallUser = (
    type: string,
    chatInfo: ChatInfo | User | null | undefined
  ) => {
    if (chatInfo?.id) {
      callUser(chatInfo.id || "", type);
    }
  };

  const handleMembersMenu = (id: string) => {
    setIsopen((prev) => {
      if (prev?.includes(id)) {
        const updatedIds = prev?.filter((menuId) => menuId !== id);
        return updatedIds;
      } else {
        return [...(prev ?? []), id];
      }
    });
  };

  const handleForward = (
    e: React.MouseEvent<HTMLLIElement, MouseEvent>,
    msg: Message
  ): void => {
    e.stopPropagation();
    setSelectedMessage(msg);
    setShowForwardModal(true);
    setIsSettingsMenuOpen("");
  };

  const handleAttach = (
    e: React.MouseEvent<HTMLLIElement, MouseEvent>,
    msg: Message
  ) => {
    e.stopPropagation();
    setSelectedMessage(msg);
    setIsAttachModalOpen(true);
    setIsSettingsMenuOpen("");
  };

  const handlePinMessage = (
    e: React.MouseEvent<HTMLLIElement, MouseEvent>,
    msg: Message
  ) => {
    e.stopPropagation();
    setSelectedMessageToPin(msg);
    setIsPinModalOpen(true);
    setIsSettingsMenuOpen("");
  };

  const handlePinDurationSelect = async (duration: number) => {
    if (!selectedMessageToPin) return;

    try {
      const result = await dispatch(
        pinMessage({
          messageId: selectedMessageToPin.id,
          duration,
        })
      ).unwrap();

      if (result.success) {
        showToast("Message pinned successfully", "success");
      }
    } catch (error: any) {
      showToast(error || "Failed to pin message", "error");
    }

    setSelectedMessageToPin(null);
  };


  function handleSeenList(
    e: React.MouseEvent<HTMLLIElement, MouseEvent>,
    msg: Message
  ) {
    e.stopPropagation();
    setSeenListOpened(msg);
    setIsSettingsMenuOpen("");
  }

  function handleEdit(
    e: React.MouseEvent<HTMLLIElement, MouseEvent>,
    msg: Message
  ) {
    e.stopPropagation();
    // Only allow editing own messages
    if (msg.senderId._id !== user?.id) return;

    setSelectedMessage(msg);
    setIsMsgEditModalOpen(true);
    setIsSettingsMenuOpen("");
  }

  const handleEditSubmit = (messageId: string, content: string) => {
    const updatedData = {
      messageId,
      updateData: { content },
    };
    dispatch(updateMessage(updatedData))
      .unwrap()
      .then(() => {
        showToast("Message updated successfully", "success");
        setSelectedMessage(null);
      })
      .catch((error) => {
        showToast(error.message || "Failed to update message", "error");
      });
  };

  function handleDelete(
    e: React.MouseEvent<HTMLLIElement, MouseEvent>,
    msg: Message
  ) {
    e.stopPropagation();
    setMesageToDelete(msg);
    setDeleteModalOpen(true);
    setIsSettingsMenuOpen("");
  }

  async function handleDeleteMessage() {
    if (!messageToDelete?.id) return;
    await dispatch(deleteMessage(messageToDelete?.id));
    setDeleteModalOpen(false);
  }

  function renderMessage(msg: Message, index: number) {
    if (msg.content && msg.content.startsWith("https://giphy.com/gifs/")) {
      const gifId = msg.content.split("/").pop();
      return (
        <Tooltip content={formatTime(msg.timestamp || "")}>
          <div className="group relative w-fit cursor-pointer">
            <div
              className={`flex flex-col ${msg?.senderId._id == user?.id
                ? "rounded-xl rounded-tr-none"
                : "rounded-xl rounded-tl-none"
                } mb-1`}
            >
              <img
                src={`https://media.giphy.com/media/${gifId}/giphy.gif`}
                alt="GIF"
                className="max-w-[150px] max-h-[150px] object-contain rounded-2xl cursor-pointer"
                onClick={() =>
                  setFullScreenImage(
                    `https://media.giphy.com/media/${gifId}/giphy.gif`
                  )
                }
                onLoad={() => {
                  if (messagesEndRef.current[id]) {
                    messagesEndRef.current[id].scrollIntoView({
                      behavior: "smooth",
                    });
                  }
                }}
              />
              {renderAttachments(msg.attachments)}
              <div className="flex gap-1 justify-end mt-1">
                <div className="text-[0.6rem] text-gray-500 font-medium">
                  {formatMessageTime(msg?.timestamp)}
                </div>
                {activeChat?.type == "dm" && msg.senderId._id == user?.id ? (
                  <>
                    {msg.seen?.find((user) => user.userId == msg.receiverId) ? (
                      <CheckCheck
                        size={14}
                        className="self-end w-fit text-blue-500"
                      />
                    ) : msg.received?.find(
                      (user) => user.userId == msg.receiverId
                    ) ? (
                      <CheckCheck
                        size={14}
                        className="self-end w-fit text-gray-500"
                      />
                    ) : (
                      <Check
                        size={14}
                        className="self-end w-fit text-gray-500"
                      />
                    )}
                  </>
                ) : null}

                {activeChat?.type !== "dm" && msg.senderId._id == user?.id ? (
                  <>
                    {msg.received?.length == 1 && msg.seen?.length == 1 ? (
                      <Check
                        size={14}
                        className="self-end w-fit text-gray-500"
                      />
                    ) : msg.received?.length > 1 && msg.seen?.length == 1 ? (
                      <CheckCheck
                        size={14}
                        className={`self-end w-fit  text-gray-500`}
                      />
                    ) : null}
                    {msg.seen?.length > 1 ? (
                      <CheckCheck
                        size={14}
                        className={`self-end w-fit  text-blue-500`}
                      />
                    ) : null}
                  </>
                ) : null}
              </div>
            </div>
          </div>
        </Tooltip>
      );
    }

    return (
      <Tooltip content={formatTime(msg.timestamp || "")}>
        <div
          onClick={() => setMsgReplyingTo(msg)}
          className="group relative w-fit cursor-pointer max-w-[85%]"
        >
          <div
            className={`flex flex-col text-sm text-gray-800 dark:text-gray-100 pt-2 pb-1
          px-2 rounded-xl ${msg.special && msg?.senderId._id == user?.id
                ? "dark:bg-[#ffd900e8] bg-[#f2d639] rounded-br-none"
                : !msg.special && msg?.senderId._id == user?.id
                  ? "rounded-br-none bg-gray-200 dark:bg-gray-700 "
                  : !msg.special && msg?.senderId._id !== user?.id
                    ? "rounded-bl-none dark:bg-primary-500 bg-primary-400 dark:bg-opacity-70"
                    : "dark:bg-[#ffd900e8] bg-[#f2d639] rounded-bl-none"
              } mb-1`}
          >
            {msg.forwardedFrom && (
              <div
                className={`flex items-center gap-1 mb-1 -mt-1 ${msg?.senderId._id == user?.id
                  ? "text-gray-500 dark:text-gray-400"
                  : "text-gray-200 dark:text-gray-300"
                  }`}
              >
                <Forward size={12} className="rotate-[-45deg]" />
                <span className="text-xs flex gap-1">
                  Forwarded{" "}
                  {msg.forwardedFrom?.name?.first ? (
                    msg.forwardedFrom?._id == user?.id ? null : (
                      <>
                        {" "}
                        from
                        <span className="font-bold capitalize italic">
                          {msg.forwardedFrom?.name?.first}
                        </span>
                        <span className="font-bold capitalize italic">
                          {msg.forwardedFrom?.name?.last}
                        </span>
                      </>
                    )
                  ) : msg.forwardedFrom?.type == "channel" ? (
                    <>
                      {" "}
                      from
                      <span className="font-bold capitalize italic">
                        {
                          channels?.list?.find(
                            (channel) =>
                              channel._id == msg.forwardedFrom.channelId
                          )?.name
                        }
                      </span>
                      <span className="capitalize"> channel</span>{" "}
                    </>
                  ) : msg.forwardedFrom?.type == "group" ? (
                    <>
                      {" "}
                      from
                      <span className="font-bold capitalize italic">
                        {
                          groups?.list?.find(
                            (group) => group._id == msg.forwardedFrom.groupId
                          )?.name
                        }
                      </span>
                      <span className=" capitalize"> group </span>
                    </>
                  ) : null}
                </span>
              </div>
            )}
            {msg.replyTo && (
              <div
                className={`flex flex-col mb-1 -mt-1 pt-1 border-l-2 px-2 rounded py-2 ${msg?.senderId._id == user?.id
                  ? "border-gray-400 dark:border-gray-500 dark:bg-gray-600 bg-gray-300"
                  : "border-gray-200 dark:border-gray-300 dark:bg-primary-600 bg-primary-500"
                  } pl-2`}
              >
                <span
                  className={`text-xs font-medium ${msg?.senderId._id == user?.id
                    ? "text-gray-600 dark:text-gray-200"
                    : "text-gray-200 dark:text-gray-200"
                    }`}
                >
                  Replying to {msg.replyTo.senderId.name.first}
                </span>
                <span
                  className={`text-xs truncate ${msg?.senderId._id == user?.id
                    ? "text-gray-500 dark:text-gray-400"
                    : "text-gray-200 dark:text-gray-300"
                    }`}
                >
                  {msg.replyTo.content}
                </span>
                {msg.replyTo.attachments &&
                  msg.replyTo.attachments.length > 0 && (
                    <div className="mt-1">
                      {renderAttachments(msg.replyTo.attachments)}
                    </div>
                  )}
              </div>
            )}
            <span
              className={`text-sm ${msg.special
                ? "dark:text-black text-black"
                : msg?.senderId._id == user?.id
                  ? "dark:text-[#bbf5f5]"
                  : "dark:text-[#dbdbaf] text-gray-200"
                } capitalize font-bold`}
            >
              {msg?.senderId?.name?.first} {msg?.senderId?.name?.last}
            </span>
            <span className="flex flex-col">
              <span
                className={`pr-2 font-medium whitespace-pre-line break-words ${msg?.senderId._id == user?.id ? "" : "text-gray-100"
                  } ${msg.special ? "dark:text-black text-black " : ""} `}
              >
                {formatMessageContent(
                  msg.content,
                  msg?.senderId._id == user?.id
                )}
              </span>
              {renderAttachments(msg.attachments)}
              <span
                className={`flex items-center justify-end gap-1  self-end ml-4 text-[0.6rem] font-light  ${msg.special
                  ? "dark:text-black text-black"
                  : msg?.senderId._id == user?.id
                    ? "text-gray-400"
                    : "text-gray-200"
                  }  `}
              >
                {formatMessageTime(msg.timestamp)}
                {/* ========SEEN========  */}
                {activeChat?.type == "dm" && msg.senderId._id == user?.id ? (
                  <>
                    {msg.seen?.find((user) => user.userId == msg.receiverId) ? (
                      <CheckCheck
                        size={14}
                        className={`w-fit  text-blue-500`}
                      />
                    ) : msg.received?.find(
                      (user) => user.userId == msg.receiverId
                    ) ? (
                      <CheckCheck
                        size={14}
                        className={`w-fit  text-gray-500`}
                      />
                    ) : (
                      <Check size={14} className="w-fit text-gray-500" />
                    )}
                  </>
                ) : null}

                {activeChat?.type !== "dm" && msg.senderId._id == user?.id ? (
                  <>
                    {msg.received?.length == 1 && msg.seen?.length == 1 ? (
                      <Check size={14} className="w-fit text-gray-500" />
                    ) : msg.received?.length > 1 && msg.seen?.length == 1 ? (
                      <CheckCheck
                        size={14}
                        className={`w-fit  text-gray-500`}
                      />
                    ) : null}
                    {msg.seen?.length > 1 ? (
                      <CheckCheck
                        size={14}
                        className={`w-fit  text-blue-500`}
                      />
                    ) : null}
                  </>
                ) : null}
              </span>
            </span>
          </div>

          <div
            className={`absolute right-1 top-1 ${isSettingsMenuOpen == msg.id || seenListOpened?.id == msg.id
              ? ""
              : "opacity-0"
              } group-hover:opacity-100 transition-opacity`}
          >
            <Forward
              size={20}
              className="text-gray-100 hover:text-gray-200 bg-gray-500 hover:bg-gray-400  dark:text-gray-100 dark:bg-gray-900  dark:hover:bg-black dark:hover:text-gray-200 cursor-pointer rounded p-1"
              onClick={(e) => {
                e.stopPropagation();
                setSeenListOpened(null);
                setIsSettingsMenuOpen((prev) => (prev == msg.id ? "" : msg.id));
              }}
            />
            {isSettingsMenuOpen == msg.id ? (
              <MsgSettingsMenu
                msg={msg}
                messagesCount={
                  messages[activeChat.type || "dm"][activeChat.id as string]
                    ?.messages?.length
                }
                reversed={false}
                index={index}
                activeChat={activeChat}
                handleSeenList={handleSeenList}
                handleForward={handleForward}
                handleReplyToMsg={handleReplyToMsg}
                setIsSettingsMenuOpen={setIsSettingsMenuOpen}
                handleAttach={handleAttach}
                handlePinMessage={handlePinMessage}
                handleEdit={handleEdit}
                handleDelete={handleDelete}
              />
            ) : null}
          </div>
          {/* SEEN MENU  */}
          {seenListOpened && seenListOpened?.id == msg.id ? (
            <div
              ref={seenListRef}
              className={`absolute min-w-52 z-[999999999] right-0 top-[50%] transform translate-y-[-50%] bg-white dark:bg-gray-700 text-black dark:text-white flex flex-col items-start  text-[0.7rem] font-semibold rounded-lg  p-1  border border-gray-300 dark:border-gray-500 shadow`}
            >
              <p className="flex items-center gap-2 p-1 text-[0.6rem]">
                <CheckCheck size={14} className="w-fit text-blue-500" />
                Read by
              </p>
              {seenListOpened.seen.map((user, i) => {
                const currentUser = users?.find((u) => u.id == user.userId);
                return (
                  <div className="flex flex-col items-start gap-1 p-1 w-full">
                    <div className="flex justify-start items-center gap-1">
                      {currentUser?.avatar ? (
                        <img
                          src={currentUser?.avatar}
                          className="w-5 h-5 rounded-full"
                        />
                      ) : (
                        <div className="min-w-5 min-h-5 capitalize rounded-full border dark:border-gray-300 border-gray-500 shadow-md flex items-center justify-center bg-primary-500 text-white text-xs">
                          {currentUser?.name?.first[0]}
                          {currentUser?.name?.last[0]}
                        </div>
                      )}
                      <p key={i} className="text-start w-full p-1 capitalize">
                        {currentUser?.name.first} {currentUser?.name.last}
                      </p>
                    </div>

                    <span className="text-[0.55rem] min-w-32 text-end">
                      {formatTime(user.seenAt)}
                    </span>
                  </div>
                );
              })}
            </div>
          ) : null}
        </div>
      </Tooltip>
    );
  }

  const handleForwardSubmit = (to: Chat) => {
    if (!selectedMessage || !to) return;

    const from =
      selectedMessage.type == "dm"
        ? selectedMessage.senderId
        : selectedMessage.type == "group"
          ? { type: "group", groupId: selectedMessage.groupId }
          : { type: "channel", channelId: selectedMessage.channelId };

    const messageData = {
      content: selectedMessage.content,
      attachments: selectedMessage.attachments || [],
      special: false,
      forwardedFrom: from,
      channelId: "",
      groupId: "",
      receiverId: "",
    };

    if (to.type === "channel") {
      messageData.channelId = to.id;
    } else if (to.type === "group") {
      messageData.groupId = to.id;
    } else if (to.type === "dm") {
      messageData.receiverId = to.id;
    }
    socket?.emit("sendMessage", messageData);
    showToast("Message Sent successfully", "message");
    setShowForwardModal(false);
    setSelectedMessage(null);
  };

  function renderAttachments(attachments: any) {
    if (!attachments?.length) return null;

    return (
      <div className="flex flex-wrap gap-2 my-2 overflow-clip break-all w-full">
        {attachments.map((attachment: any, index: number) => {
          const fileName = attachment.split("/").pop();
          if (isImageFile(fileName)) {
            return (
              <img
                key={index}
                src={attachment}
                alt={fileName}
                className="max-w-[120px] h-auto object-contain rounded-2xl cursor-pointer"
                onClick={() => setFullScreenImage(attachment)}
                onLoad={() => {
                  if (messagesEndRef.current[id]) {
                    messagesEndRef.current[id].scrollIntoView({
                      behavior: "smooth",
                    });
                  }
                }}
              />
            );
          } else {
            return (
              <div
                key={index}
                className="flex flex-col items-center justify-center p-2 bg-gray-100 dark:bg-gray-700 rounded-lg cursor-pointer"
                onClick={() => window.open(attachment, "_blank")}
              >
                {getFileIcon(fileName)}
                <span className="mt-1 text-xs text-center break-all max-w-[100px]">
                  {fileName}
                </span>
              </div>
            );
          }
        })}
      </div>
    );
  }

  const handleClose = (chatId: string) => {
    setMinimizedChats(minimizedChats.filter((chat) => chat.id !== chatId));
    setMaximizedChats(maximizedChats.filter((chat) => chat.id !== chatId));
    // dispatch(setActiveChat(null))
    socket?.emit("leaveChat");
    // dispatch(setActiveChat({ type: "reset" }));

    // Remove the chatId from the open state
    setIsopen((prev) => {
      if (prev?.includes(chatId)) {
        const updatedIds = prev.filter((menuId) => menuId !== chatId);
        return updatedIds;
      } else {
        return null;
      }
    });


    // Join conversation for the left opend maxmized chat if any
    const openedChatBox = maximizedChats.length > 0 ? maximizedChats[0] : null
    if (openedChatBox) {
      if (type === "dm") {
        if (openedChatBox.id === user?.id) {
          socket?.emit("joinConversation", {
            conversationType: "dm",
            conversationId: `dm_${[user?.id, openedChatBox.id].sort().join("_")}`,
          });
          dispatch(
            setActiveChatAndSync({
              type: "dm",
              id: `dm_${openedChatBox.id}_${openedChatBox.id}`,
              name: users?.find((u) => u.id === openedChatBox.id)?.name?.first || "Unknown",
            })
          );
        } else {
          const [, , userId2] = openedChatBox.id.split("_");
          socket?.emit("joinConversation", {
            conversationType: "dm",
            conversationId: openedChatBox.id,
          });
          dispatch(
            setActiveChatAndSync({
              type: "dm",
              id: openedChatBox.id,
              name: users?.find((u) => u.id === userId2)?.name?.first || "Unknown",
            })
          );
        }
      } else {
        socket?.emit("joinConversation", {
          conversationType: type,
          conversationId: openedChatBox.id,
        });
        const chatInfo = getChatInfo(openedChatBox.id, type);
        dispatch(
          setActiveChatAndSync({
            type,
            id: openedChatBox.id,
            name: `${chatInfo?.name}`,
          })
        );
      }
    }

  };

  const handleLoadMore = (chatId: string, type: ChatTypes) => {
    const info = getChatLoadInfo(chatId, type, chatLoadInfo);
    if (info && !info.fullyLoaded) {
      const nextPage = info.lastLoadedPage + 1;
      fetchMessages(chatId, type, nextPage);
    }
  };

  const handleMinimize = (chatId: string, type: ChatTypes) => {
    setMaximizedChats(maximizedChats.filter((chat) => chat.id !== chatId));
    if (!minimizedChats.find((chat) => chat.id === chatId)) {
      setMinimizedChats([...minimizedChats, { id: chatId, type }]);
    }

    setIsopen((prev) => {
      if (prev?.includes(chatId)) {
        const updatedIds = prev.filter((menuId) => menuId !== chatId);
        return updatedIds;
      } else {
        return null;
      }
    });
    socket?.emit("leaveChat");
    dispatch(setActiveChat({ type: "reset" }));
  };

  function handleReplyToMsg(
    e: React.MouseEvent<HTMLLIElement, MouseEvent>,
    msg: Message
  ) {
    e.stopPropagation();
    setMsgReplyingTo(msg);
  }

  return (
    <div
      key={id}
      className="relative flex flex-col bg-white dark:bg-gray-800 rounded-t-lg shadow-lg  border dark:border-gray-700 border-gray-200"
      style={{ height: '55vh', width: '370px' }}
    >
      {/* Chat header */}
      <div className="flex items-center justify-between p-3 border-b dark:border-gray-700">
        <div className="flex items-center space-x-2">
          {type === "dm" ? (
            chatInfo?.avatar ? (
              <img
                src={chatInfo.avatar || "/user-avatar.png"}
                alt={name}
                className="w-8 h-8 rounded-full object-cover"
              />
            ) : (
              <div className="w-8 h-8 rounded-full border dark:border-gray-300 border-gray-500 shadow-md flex items-center justify-center bg-primary-500 text-white text-sm">
                <span className="capitalize">{chatInfo?.name?.first?.[0]}</span>
                {chatInfo?.name?.last?.[0]}
              </div>
            )
          ) : null}

          {type === "group" ? (
            <img
              src={chatInfo?.avatar || "/group-default.jpg"}
              alt={name}
              className="w-8 h-8 rounded-full object-cover"
            />
          ) : null}
          {type === "channel" ? (
            <span className="text-2xl font-bold">#</span>
          ) : null}

          <div className="relative group">
            <h3
              className={`font-medium capitalize text-sm tracking-tighter max-w-[90px] overflow-clip line-clamp-1`}
            >
              {name}
            </h3>
            <div className="min-w-[150px] rounded-full absolute bottom-8 left-0 mb-2 hidden group-hover:block capitalize bg-white dark:bg-gray-400/20 shadow dark:text-white text-xs  py-1 px-2">
              {name}
            </div>
          </div>

          {/* Members menu */}
          {type === "dm" || !id ? null : (
            <div
              ref={menuRef}
              onClick={() => handleMembersMenu(id)}
              className="relative flex justify-around gap-1 z-10 cursor-pointer items-center bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700/60 hover:border-gray-300 dark:hover:border-gray-600 shadow-sm rounded-lg p-1.5 ml-4"
            >
              <Users size={17} />
              <span className="text-xs dark:bg-[#3c4450] bg-gray-300 w-5 flex justify-center items-center rounded-full">
                {chatInfo?.members?.length}
              </span>
              {/* MENU  */}
              {id && open?.includes(id) ? (
                <div className="flex flex-col gap-y-1 min-w-32 absolute top-full mt-1 left-0 border border-gray-200 dark:border-gray-700/60 dark:bg-[#1f2937] bg-white rounded-lg  max-h-[20rem] overflow-y-auto custom-scrollbar z-50 py-1">
                  {chatInfo?.members?.map((member: any, index: number) => (
                    <div
                      key={index}
                      className="capitalize text-xs whitespace-nowrap hover:bg-gray-400 hover:bg-opacity-10 px-2 py-1"
                      // onClick={() => selectChat(member.id)}
                      onClick={() =>
                        handleMaximize(
                          `dm_${[user?.id, member?.id].sort().join("_")}`,
                          "dm"
                        )
                      }
                    >
                      {member.name}
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          )}
        </div>
        {/* ============ACTION BTNS================ */}
        <div className="flex items-center space-x-1">
          {!id ? null : (
            <div className="flex">
              <div
                className="flex  shrink-0 rounded-lg bg-white dark:bg-gray-800  shadow-sm p-1 mx-1 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 "
                onClick={() =>
                  setAttachmentsSidebarOpen((prev) =>
                    prev === "attachments" ? "" : "attachments"
                  )
                }
              >
                <Paperclip size={14} className="self-center mx-1" />
              </div>
              {type === "dm" ? (
                <>
                  <button
                    className="p-1 shrink-0 rounded-lg bg-white dark:bg-gray-800  shadow-sm ml-1 hover:bg-gray-100 dark:hover:bg-gray-700"
                    onClick={() => handleCallUser("audio", chatInfo)}
                    disabled={callAccepted && !callEnded}
                  >
                    <Phone
                      size={17}
                      className={`cursor-pointer text-primary-500`}
                    />
                  </button>
                  <button
                    className="p-1 shrink-0 rounded-lg bg-white dark:bg-gray-800  shadow-sm mx-2 hover:bg-gray-100 dark:hover:bg-gray-700 "
                    onClick={() => handleCallUser("video", chatInfo)}
                    disabled={callAccepted && !callEnded}
                  >
                    <Video
                      size={20}
                      className={`cursor-pointer text-primary-500`}
                    />
                  </button>
                </>
              ) : null}
            </div>
          )}
          <button
            onClick={() => handleMinimize(id, type)}
            className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
          >
            <Minus className="w-4 h-4" />
          </button>
          <button
            onClick={() => handleClose(id)}
            className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      <AttachmentsSidebar
        isOpen={attachmentsSidebarOpen}
        setIsOpen={setAttachmentsSidebarOpen}
        floating={true}
      />

      {/* Chat messages */}
      <div className="flex-1  overflow-y-auto custom-scrollbar overflow-x-hidden">
        {/* Pinned Messages Section */}

        {messages[type][id]?.pinnedMessages?.length > 0 ? (
          <PinnedMesaages
            showToast={showToast}
            floating={true}
            chatType={type}
            chatId={id}
          />
        ) : null}

        <div className="p-3">
          {loadInfo && !loadInfo.fullyLoaded && chatMessages.length > 0 && (
            <button
              onClick={() => handleLoadMore(id, type)}
              className="mb-4 w-full text-center text-xs text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
            >
              Load More
            </button>
          )}
          {loadInfo && loadInfo.fullyLoaded && (
            <div className="text-center text-xs text-gray-500 dark:text-gray-400 mb-4">
              Beginning of conversation
            </div>
          )}
          {chatMessages
            ?.slice()
            ?.reverse()
            ?.map((msg, i) => (
              <div
                key={i}
                className={`group w-full flex items-start ${msg?.senderId._id == user?.id &&
                  "self-end flex-row-reverse flex-start"
                  } mb-1 last:mb-0`}
              >
                <img
                  className={`rounded-full self-end w-10 h-10 ${msg?.senderId._id == user?.id ? "ml-2" : "mr-2"
                    }`}
                  src={msg?.senderId?.avatar || "/user-avatar.png"}
                  width="40"
                  height="40"
                  alt={msg?.senderId?.name?.first}
                />
                <div className="flex flex-col gap-y-1 pt-0 w-full">
                  <div
                    className={`${msg?.senderId._id == user?.id && "flex flex-col items-end"
                      }`}
                  >
                    {renderMessage(msg, i)}
                  </div>
                </div>
              </div>
            ))}
          <div
            ref={(el: HTMLDivElement | null) => {
              messagesEndRef.current[id] = el;
            }}
          />
        </div>
      </div>

      <MessagesFooter
        floating={true}
        msgReplyingTo={msgReplyingTo}
        setMsgReplyingTo={setMsgReplyingTo}
        MaxmizedId={id}
        MaxmizedType={type}
        MaxmizedName={name}
      />

      <ForwardModal
        isOpen={showForwardModal}
        onClose={() => {
          setShowForwardModal(false);
          setSelectedMessage(null);
        }}
        onSubmit={handleForwardSubmit}
        floating={true}
      />

      <AttachModal
        isOpen={isAttachModalOpen}
        onClose={() => {
          setIsAttachModalOpen(false);
          setSelectedMessage(null);
        }}
        selectedItemToAttach={selectedMessage}
        floating={true}
        modal={false}
      />

      <EditMessageModal
        isOpen={isMsgEditModalOpen}
        onClose={() => setIsMsgEditModalOpen(false)}
        message={selectedMessage}
        floating={true}
        onSubmit={handleEditSubmit}
      />

      <PinMessageModal
        isOpen={isPinModalOpen}
        onClose={() => {
          setIsPinModalOpen(false);
          setSelectedMessageToPin(null);
        }}
        onPin={handlePinDurationSelect}
      />

      <ConfirmationModal
        isOpen={deleteModalOpen}
        onClose={() => {
          setDeleteModalOpen(false);
          setMesageToDelete(null);
        }}
        onConfirm={handleDeleteMessage}
        title="Delete Message"
        message="Are you sure you want to delete this message? This action cannot be undone."
        type="delete"
      />

      {fullScreenImage && (
        <FullScreenImage
          src={fullScreenImage}
          alt="Full screen image"
          onClose={() => setFullScreenImage(null)}
        />
      )}
    </div>
  );
}
