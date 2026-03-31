import React, { useState } from "react";
import { useAiChat } from "../context/AiChatContext";
import ConfirmModal from "./ConfirmModal";
import { Trash2, Plus, CircleCheck, Bot, ChevronLeft } from "lucide-react";
import { AiChatContextType, AiChat, GroupedChats } from "@rofodio/types/solaries";
import showToast from "@rofodio/utils/show-toast";

const AiSidebar: React.FC = () => {
    const { chats, currentChat, createChat, selectChat, deleteChat } =
        useAiChat() as AiChatContextType;

    const [isDeleteMode, setIsDeleteMode] = useState<boolean>(false);
    const [selectedChats, setSelectedChats] = useState<Set<string>>(new Set());
    const [showConfirmModal, setShowConfirmModal] = useState<boolean>(false);
    const [chatToDelete, setChatToDelete] = useState<string | null>(null);
    const [expanded, setExpanded] = useState<boolean>(true);

    const handleNewChat = async (): Promise<void> => {
        try {
            await createChat();
            setIsDeleteMode(false);
            setSelectedChats(new Set());
        } catch (error) {
            showToast("Failed to create new chat", "error");
        }
    };

    const handleSelectChat = async (chatId: string): Promise<void> => {
        if (isDeleteMode) {
            setSelectedChats((prev) => {
                const newSet = new Set(prev);
                if (newSet.has(chatId)) {
                    newSet.delete(chatId);
                } else {
                    newSet.add(chatId);
                }
                return newSet;
            });
            return;
        }

        try {
            await selectChat(chatId);
        } catch (error) {
            showToast("Failed to select chat", "error");
        }
    };

    const handleDeleteClick = (e: React.MouseEvent, chatId: string): void => {
        e.stopPropagation();
        setChatToDelete(chatId);
        setShowConfirmModal(true);
    };

    const handleConfirmDelete = async (): Promise<void> => {
        try {
            if (chatToDelete) {
                await deleteChat(chatToDelete);
                showToast("Chat deleted successfully", "success");
            }
        } catch (error) {
            showToast("Failed to delete chat", "error");
        } finally {
            setShowConfirmModal(false);
            setChatToDelete(null);
        }
    };

    const handleBulkDelete = async (): Promise<void> => {
        try {
            const promises = Array.from(selectedChats).map((chatId) =>
                deleteChat(chatId)
            );
            await Promise.all(promises);
            showToast("Selected chats deleted successfully", "success");
        } catch (error) {
            showToast("Failed to delete chats", "error");
        } finally {
            setSelectedChats(new Set());
            setIsDeleteMode(false);
        }
    };

    const formatDate = (date: string | Date): string => {
        const now = new Date();
        const chatDate = new Date(date);
        const diffDays = Math.floor(
            (now.getTime() - chatDate.getTime()) / (1000 * 60 * 60 * 24)
        );

        if (diffDays === 0) return "Today";
        if (diffDays === 1) return "Yesterday";
        if (diffDays <= 7) return "7 Days";
        return new Date(date).toLocaleDateString();
    };

    const groupChatsByDate = (chats: AiChat[]): GroupedChats => {
        return chats.reduce<GroupedChats>((groups, chat) => {
            const date = formatDate(chat.createdAt);
            if (!groups[date]) {
                groups[date] = [];
            }
            groups[date].push(chat);
            return groups;
        }, {});
    };

    return (
        <div
            className={`${expanded ? "w-72" : "w-20"
                } min-h-[80vh] max-h-[90vh] overflow-auto  overflow-y-auto bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700 flex flex-col transition-all duration-200 ease-in-out`}
        >
            <div className="p-4">
                <div className="flex items-center justify-between mt-1 mb-4">
                    {/* Logo */}
                    <div className="w-full flex justify-center items-center">
                        <div className="flex items-center gap-3">
                            <Bot className="shrink-0" />
                            {expanded && (
                                <h1 className="text-lg font-medium text-gray-900 dark:text-white">
                                    SOLARIS
                                </h1>
                            )}
                        </div>
                    </div>

                    <div className="flex items-center space-x-2">
                        {chats.length > 0 && expanded && (
                            <button
                                onClick={() => setIsDeleteMode(!isDeleteMode)}
                                className={`p-1.5 rounded-lg transition-colors ${isDeleteMode
                                    ? "bg-red-100 dark:bg-red-900/50 text-red-600 dark:text-red-400"
                                    : "hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 dark:text-gray-400"
                                    }`}
                            >
                                <Trash2 className="w-5 h-5" />
                            </button>
                        )}
                    </div>
                </div>
                <button
                    onClick={handleNewChat}
                    className="flex items-center justify-center space-x-2 w-full px-3 py-2 bg-primary-50 dark:bg-primary-900/50 text-primary-600 dark:text-primary-400 rounded-lg hover:bg-primary-100 dark:hover:bg-primary-900/70 transition-colors"
                >
                    <Plus className="w-5 h-5 shrink-0" />
                    {expanded && <span className="text-sm">New chat</span>}
                </button>
            </div>

            <div className="flex-1 overflow-y-auto">
                <div className="px-3">
                    {isDeleteMode && selectedChats.size > 0 && expanded && (
                        <div className="mx-2 mb-4 p-2 bg-red-50 dark:bg-red-200/20 font-semibold rounded-lg flex items-center justify-between">
                            <span className="text-sm text-red-600">
                                {selectedChats.size} selected
                            </span>
                            <button
                                onClick={handleBulkDelete}
                                className="px-2 py-1 text-xs text-white bg-red-600 rounded hover:bg-red-700"
                            >
                                Delete
                            </button>
                        </div>
                    )}
                    {Object.entries(groupChatsByDate(chats)).map(([date, items]) => (
                        <div key={date} className="mb-6">
                            {expanded && (
                                <h3 className="px-2 mb-1 text-xs font-medium text-gray-500 dark:text-gray-400">
                                    {date}
                                </h3>
                            )}
                            {items.map((chat) => (
                                <div
                                    key={chat._id}
                                    onClick={() => handleSelectChat(chat._id)}
                                    className={`group flex items-center justify-between cursor-pointer w-full px-2 py-2 mb-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-sm transition-colors ${currentChat?._id === chat._id
                                        ? "bg-gray-100 dark:bg-gray-700"
                                        : ""
                                        } ${isDeleteMode ? "cursor-pointer" : ""}`}
                                >
                                    <div className="flex items-center space-x-2 flex-1 min-w-0">
                                        {isDeleteMode && expanded && (
                                            <div
                                                className={`w-5 h-5 rounded-full border flex items-center justify-center ${selectedChats.has(chat._id)
                                                    ? "bg-primary-600 border-primary-600"
                                                    : "border-gray-300"
                                                    }`}
                                            >
                                                {selectedChats.has(chat._id) && (
                                                    <CircleCheck className="w-4 h-4 text-white" />
                                                )}
                                            </div>
                                        )}
                                        {expanded ? (
                                            <span className="truncate text-gray-700 dark:text-gray-200">
                                                {chat.messages[0]?.content || "New Chat"}
                                            </span>
                                        ) : (
                                            <div className="w-5 h-5 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center mx-auto">
                                                <span className="text-xs text-gray-600 dark:text-gray-300">
                                                    {(
                                                        chat.messages[0]?.content?.[0] || "N"
                                                    ).toUpperCase()}
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                    {!isDeleteMode && expanded && (
                                        <button
                                            onClick={(e) => handleDeleteClick(e, chat._id)}
                                            className="p-1 text-gray-400 dark:text-gray-500 hover:text-red-500 dark:hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    )}
                                </div>
                            ))}
                        </div>
                    ))}
                </div>
            </div>

            {/* Expand / collapse button */}
            <div className="border-t border-gray-200 dark:border-gray-700">
                <button
                    onClick={() => setExpanded(!expanded)}
                    className="flex items-center justify-center w-full p-4 text-gray-400 hover:text-gray-500 dark:text-gray-500 dark:hover:text-gray-400"
                >
                    <ChevronLeft
                        className={`w-6 h-6 transition-transform duration-200 ${expanded ? "" : "transform rotate-180"
                            }`}
                    />
                </button>
            </div>

            <ConfirmModal
                isOpen={showConfirmModal}
                onClose={() => {
                    setShowConfirmModal(false);
                    setChatToDelete(null);
                }}
                onConfirm={handleConfirmDelete}
                title="Delete Chat"
                message="Are you sure you want to delete this chat? This action cannot be undone."
            />
        </div>
    );
};

export default AiSidebar;