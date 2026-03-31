import React, { useEffect, useRef, useState } from "react";
import useClickOutside from "../../hooks/useClickOutside";
import { useSelector, useDispatch } from "react-redux";
import {
    ArrowDown,
    MousePointerClick,
    Forward,
    CheckCheck,
    Check,
} from "lucide-react";

import socket from "@rofodio/utils/socket-service";
import FullScreenImage from "@rofodio/ui/full-screen-image";
import {
    getFileIcon,
    isImageFile,
    formatMessageTime,
    formatTime,
} from "@rofodio/utils/utils";
import ForwardModal from "./models/ForwardModal";
import showToast from "@rofodio/utils/show-toast";
import AttachModal from "./models/AttachModal";
import {
    updateMessage,
    deleteMessage,
    pinMessage,
} from "@rofodio/store/chats-slice";
import EditMessageModal from "./models/EditMessageModal";
import PinMessageModal from "./models/PinMessageModal";
import { Tooltip } from "@heroui/react";
import ConfirmationModal from "@rofodio/ui/confirmation-modal";
import PinnedMesaages from "./PinnedMesaages";
import { AppDispatch, RootState } from "../../store/Store";
import { Chat, Message } from "@rofodio/types/messages";
import MsgSettingsMenu from "./MsgSettingsMenu";
import { formatMessageContent } from "@rofodio/utils/messages";

interface MessagesBodyProps {
    attachmentsSidebarOpen: "attachments" | "files" | "";
    handleReplyToMsg: (e: React.MouseEvent, msg: Message) => void;
    setFullScreenImage: React.Dispatch<React.SetStateAction<string | null>>;
}

function MessagesBody({
    attachmentsSidebarOpen,
    handleReplyToMsg,
    setFullScreenImage
}: MessagesBodyProps) {
    const dispatch = useDispatch<AppDispatch>();
    const { activeChat, messages, chatLoadInfo, channels, groups } = useSelector(
        (state: RootState) => state.chats
    );

    const { user, users } = useSelector((state: RootState) => state.auth);
    const limit = 10;
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const containerRef = useRef<HTMLDivElement | null>(null);
    const [showScrollButton, setShowScrollButton] = useState(false);
    const [selectedMessage, setSelectedMessage] = useState<Message | null>(null);
    const [showForwardModal, setShowForwardModal] = useState(false);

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
    const [isPinModalOpen, setIsPinModalOpen] = useState(false);
    const [selectedMessageToPin, setSelectedMessageToPin] =
        useState<Message | null>(null);
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [messageToDelete, setMesageToDelete] = useState<Message | null>(null);

    const displayedMessages = getMessages()

    const chatInfo = getChatInfo();

    useEffect(() => {
        if (activeChat.type && activeChat.id) {
            const chatInfo = getChatInfo();
            if (
                !chatInfo ||
                (!chatInfo.fullyLoaded && chatInfo.lastLoadedPage === 0)
            ) {
                fetchMessages(1);
            }
        }
    }, [activeChat, dispatch]);

    function getChatInfo() {
        if (!activeChat?.id) return;

        switch (activeChat.type) {
            case "channel":
                return chatLoadInfo.channel[activeChat.id];
            case "group":
                return chatLoadInfo.group[activeChat.id];
            case "dm":
                return chatLoadInfo.dm[activeChat.id];
            default:
                return null;
        }
    }

    async function fetchMessages(page: number) {
        if (activeChat.type == "dm" && activeChat.id === user?.id) {
            socket?.emit("fetchMessages", {
                conversationType: activeChat.type,
                conversationId: `dm_${activeChat.id}_${activeChat.id}`,
                page,
                limit,
            });
        }

        if (activeChat.type == "dm" && activeChat.id !== user?.id) {
            socket?.emit("fetchMessages", {
                conversationType: activeChat.type,
                conversationId: activeChat.id,
                page,
                limit,
            });
        }

        if (activeChat.type !== "dm") {
            socket?.emit("fetchMessages", {
                conversationType: activeChat.type,
                conversationId: activeChat.id,
                page,
                limit,
            });
        }
    }


    function getMessages() {
        if (!activeChat?.id) return;


        switch (activeChat.type) {
            case "channel":
                return messages.channel[activeChat?.id]?.messages || [];
            case "group":
                return messages.group[activeChat?.id]?.messages || [];
            case "dm":
                if (activeChat.id == user?.id) {
                    return messages.dm[activeChat.id]?.messages || [];
                } else {
                    return messages.dm[activeChat?.id]?.messages || [];
                }
            default:
                return [];
        }
    }

    const handleForward = (
        e: React.MouseEvent<HTMLLIElement, MouseEvent>,
        msg: Message
    ) => {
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
        if (!messageToDelete) return;
        await dispatch(deleteMessage(messageToDelete.id));
        setDeleteModalOpen(false);
    }

    function handlePinMessage(
        e: React.MouseEvent<HTMLLIElement, MouseEvent>,
        msg: Message
    ) {
        e.stopPropagation();
        setSelectedMessageToPin(msg);
        setIsPinModalOpen(true);
        setIsSettingsMenuOpen("");
    }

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

    function renderMessage(msg: Message, index: number) {
        if (msg.content.startsWith("https://giphy.com/gifs/")) {
            const gifId = msg.content.split("/").pop();
            return (
                <Tooltip content={formatTime(msg.timestamp)}>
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
                                className="max-w-[240px] max-h-[240px] object-contain rounded-2xl cursor-pointer"
                                onClick={() =>
                                    setFullScreenImage(
                                        `https://media.giphy.com/media/${gifId}/giphy.gif`
                                    )
                                }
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
            <Tooltip content={formatTime(msg.timestamp)}>
                <div className="group relative w-fit cursor-pointer max-w-[45%]">
                    <div
                        className={`flex flex-col text-sm text-gray-800 dark:text-gray-100 pt-2 pb-1
          px-2  rounded-xl  ${msg.special && msg?.senderId._id == user?.id
                                ? "dark:bg-[#ffd900e8] bg-[#f2d639] rounded-br-none"
                                : !msg.special && msg?.senderId._id == user?.id
                                    ? "rounded-br-none bg-gray-200 dark:bg-gray-800"
                                    : !msg.special && msg?.senderId._id !== user?.id
                                        ? "rounded-bl-none dark:bg-primary-500 bg-primary-400 dark:bg-opacity-70"
                                        : "dark:bg-[#ffd900e8] bg-[#f2d639] rounded-bl-none"
                            } mb-1`}
                    >
                        {msg.forwardedFrom ? (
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
                        ) : null}
                        {msg.replyTo ? (
                            <div
                                className={`flex flex-col mb-1 -mt-1 pt-1 border-l-2 px-2 rounded py-2 ${msg?.senderId._id == user?.id
                                    ? "border-gray-400 dark:border-gray-500 dark:bg-gray-700 bg-gray-300"
                                    : "border-gray-200 dark:border-gray-300 dark:bg-primary-600 bg-primary-500"
                                    } pl-2`}
                            >
                                <span
                                    className={`text-xs font-medium ${msg?.senderId._id == user?.id
                                        ? "text-gray-600 dark:text-gray-200"
                                        : "text-gray-200 dark:text-gray-200"
                                        }`}
                                >
                                    Replying to {msg.replyTo?.senderId?.name.first}
                                </span>
                                <span
                                    className={`text-xs truncate max-w-[300px] ${msg?.senderId._id == user?.id
                                        ? "text-gray-500 dark:text-gray-400"
                                        : "text-gray-200 dark:text-gray-300"
                                        }`}
                                >
                                    {msg.replyTo.content}
                                </span>
                                {renderAttachments(msg.replyTo.attachments)}
                            </div>
                        ) : null}
                        <span
                            className={`text-sm pr-5 ${msg.special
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
                                className={`pr-12 font-medium whitespace-pre-line break-words ${msg?.senderId._id == user?.id ? "" : "text-gray-100"
                                    } ${msg.special ? "dark:text-black text-black " : ""} `}
                            >
                                {formatMessageContent(
                                    msg.content,
                                    msg?.senderId._id == user?.id
                                )}
                            </span>
                            {renderAttachments(msg.attachments)}
                            <span
                                className={`flex items-center justify-end gap-1 self-end ml-4 text-[0.6rem] font-light ${msg.special
                                    ? "dark:text-black text-black"
                                    : msg?.senderId._id == user?.id
                                        ? "text-gray-400"
                                        : "text-gray-200"
                                    } `}
                            >
                                {formatMessageTime(msg.timestamp)}

                                {/* ========SEEN========  */}
                                {activeChat?.type == "dm" && msg.senderId._id == user?.id ? (
                                    <>
                                        {msg.seen?.find((user) => user.userId == msg.receiverId) ? (
                                            <CheckCheck size={14} className="w-fit text-blue-500" />
                                        ) : msg.received?.find(
                                            (user) => user.userId == msg.receiverId
                                        ) ? (
                                            <CheckCheck size={14} className="w-fit text-gray-500" />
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
                        className={`absolute right-1 top-2 ${isSettingsMenuOpen == msg.id || seenListOpened?.id == msg.id
                            ? ""
                            : "opacity-0"
                            } group-hover:opacity-100 transition-opacity`}
                    >
                        {/* SETTINGS MENU TRIGGER  */}
                        <Forward
                            size={20}
                            className="text-gray-100 hover:text-gray-200 bg-gray-500 hover:bg-gray-400  dark:text-gray-100 dark:bg-gray-900  dark:hover:bg-black dark:hover:text-gray-200 cursor-pointer rounded p-1"
                            onClick={(e) => {
                                e.stopPropagation();
                                setSeenListOpened(null);
                                setIsSettingsMenuOpen((prev) => (prev == msg.id ? "" : msg.id));
                            }}
                        />
                        {/* SETTINGS MENU   */}
                        {isSettingsMenuOpen == msg.id ? (
                            <MsgSettingsMenu
                                msg={msg}
                                messagesCount={
                                    messages[activeChat.type || "dm"][activeChat.id as string]
                                        ?.messages?.length
                                }
                                reversed={true}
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
                            className={`absolute min-w-80 z-[999999999] right-[110%] top-[50%] transform translate-y-[-50%] bg-white dark:bg-gray-700 text-black dark:text-white flex flex-col items-start  text-[0.7rem] font-semibold rounded-lg  p-1  border border-gray-300 dark:border-gray-500 shadow`}
                        >
                            <div className="absolute  left-[98%] top-[50%] translate-y-[-50%] rotate-90 w-0 h-0 border-l-[10px] border-l-transparent border-r-[10px] border-r-transparent border-b-[10px] border-b-white dark:border-b-gray-700"></div>
                            <p className="flex items-center gap-2 p-1 text-[0.6rem]">
                                <CheckCheck size={14} className="w-fit text-blue-500" />
                                Read by
                            </p>
                            {seenListOpened.seen.map((user, i) => {
                                const currentUser = users?.find((u) => u.id == user.userId);
                                return (
                                    <div className="flex items-center gap-2 p-1 w-full">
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

    function renderAttachments(attachments: any) {
        if (!attachments?.length) return null;

        return (
            <div className="flex flex-wrap gap-2 my-2">
                {attachments.map((attachment: any, index: number) => {
                    const fileName = attachment.split("/").pop();
                    if (isImageFile(fileName)) {
                        return (
                            <img
                                key={index}
                                src={attachment}
                                alt={fileName}
                                className="w-[220px] max-w-full h-auto object-contain rounded-2xl cursor-pointer"
                                onClick={() => setFullScreenImage(attachment)}
                            />
                        );
                    } else {
                        return (
                            <div
                                key={index}
                                className="flex flex-col items-center justify-center p-2 px-8 bg-gray-100 dark:bg-gray-700 rounded-lg cursor-pointer"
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

    function handleLoadMore() {
        if (chatInfo && !chatInfo.fullyLoaded) {
            const nextPage = chatInfo.lastLoadedPage + 1;
            fetchMessages(nextPage);
        }
    }

    function scrollToBottom() {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
        setShowScrollButton(false);
    }

    useEffect(() => {
        const container = containerRef.current;
        if (container) {
            const handleScroll = () => {
                const scrollTop = Math.round(container.scrollTop);
                const scrollHeight = container.scrollHeight;
                const clientHeight = container.clientHeight;

                const isAtBottom = scrollHeight - scrollTop - clientHeight <= 300;
                setShowScrollButton(!isAtBottom);
            };

            container.addEventListener("scroll", handleScroll);
            return () => container.removeEventListener("scroll", handleScroll);
        }
    }, []);

    useEffect(() => {
        scrollToBottom();
    }, [displayedMessages ? displayedMessages[0] : null]);

    return (
        <div className="grow flex flex-col">
            {/* Pinned Messages Section */}
            {activeChat?.id &&
                activeChat?.type &&
                messages[activeChat?.type][activeChat?.id]?.pinnedMessages?.length > 0 ? (
                <PinnedMesaages
                    showToast={showToast}
                    floating={false}
                    chatType={activeChat?.type}
                    chatId={activeChat?.id}
                />
            ) : null}

            {/* Existing Messages Content */}
            <div
                ref={containerRef}
                className={`grow custom-scrollbar px-4 sm:px-6 md:px-5 py-6 flex flex-col-reverse overflow-y-auto transition-all duration-300 ${attachmentsSidebarOpen ? "pr-1/2" : ""
                    }`}
                style={{ maxHeight: "calc(100vh - 200px)" }}
            >
                <div ref={messagesEndRef} />
                {showScrollButton && (
                    <button
                        onClick={() => scrollToBottom()}
                        className="absolute bottom-2 right-4 transition-all duration-200 ease-in-out p-1 shrink-0 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700/60 hover:border-gray-300 dark:hover:border-gray-600 shadow-sm ml-2"
                    >
                        <ArrowDown size={20} className="cursor-pointer text-primary-500" />
                    </button>
                )}

                {displayedMessages?.map((msg, i) => (
                    <div
                        key={i}
                        className={`group w-full flex items-start ${msg?.senderId._id == user?.id &&
                            "self-end flex-row-reverse flex-start"
                            } mb-3 last:mb-0`}
                    >
                        <img
                            className={`rounded-full self-end w-11 h-11 ${msg?.senderId._id == user?.id ? "ml-4" : "mr-4"
                                }`}
                            src={msg?.senderId?.avatar || "/user-avatar.png"}
                            width="40"
                            height="40"
                            alt={msg?.senderId?.name?.first}
                        />
                        <div className="flex flex-col gap-y-1 pt-2 w-full">
                            <div
                                className={`${msg?.senderId._id == user?.id && "flex flex-col items-end"
                                    }`}
                            >
                                {renderMessage(msg, i)}
                            </div>
                        </div>
                    </div>
                ))}
                {chatInfo &&
                    !chatInfo.fullyLoaded &&
                    displayedMessages &&
                    displayedMessages?.length > 0 ? (
                    <button
                        onClick={handleLoadMore}
                        className="mb-4 self-center z-10 dark:bg-[#1f2937] bg-[#d9dbdf] text-xs w-fit font-thin rounded-2xl py-2 px-4 tracking-wider bg-opacity-60 cursor-pointer border border-gray-300 dark:border-gray-700/60 hover:bg-[#c8cbcf] hover:dark:bg-gray-500/60"
                    >
                        Load More
                    </button>
                ) : null}
                {chatInfo && chatInfo.fullyLoaded ? (
                    <div className="mb-8 self-center text-xs text-gray-500 dark:text-gray-400">
                        This is the beginning of this conversation
                    </div>
                ) : null}
                {!chatInfo && !activeChat?.type ? (
                    <div className="min-h-full w-full flex flex-col justify-center items-center py-12 ">
                        <MousePointerClick size={100} />
                        <h1 className="font-semibold text-xl">Select a chat to view. </h1>
                    </div>
                ) : null}
            </div>

            <ForwardModal
                isOpen={showForwardModal}
                onClose={() => {
                    setShowForwardModal(false);
                    setSelectedMessage(null);
                }}
                onSubmit={handleForwardSubmit}
                floating={false}
            />

            <EditMessageModal
                isOpen={isMsgEditModalOpen}
                onClose={() => {
                    setIsMsgEditModalOpen(false);
                    setSelectedMessage(null);
                }}
                onSubmit={handleEditSubmit}
                message={selectedMessage}
                floating={false}
            />

            <AttachModal
                isOpen={isAttachModalOpen}
                onClose={() => {
                    setIsAttachModalOpen(false);
                    setSelectedMessage(null);
                }}
                selectedItemToAttach={selectedMessage}
                floating={false}
                modal={false}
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

        </div>
    );
}

export default MessagesBody;
