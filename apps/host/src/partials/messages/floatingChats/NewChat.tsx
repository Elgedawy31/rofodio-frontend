import React, { useState } from "react";
import { useSelector } from "react-redux";
import { Search, X } from "lucide-react";
import { RootState } from "../../../store/Store";
import { ChatTypes, messagesNotificationsParams } from "@rofodio/types/messages";

interface NewChatProps {
    setShowNewChatDialog: React.Dispatch<React.SetStateAction<boolean>>;
    handleMaximize: (id: string, type: ChatTypes) => void;
    chatsStatus: messagesNotificationsParams;
    getChatInfo: (chatId: string, type: string) => any;
}

export default function NewChat({
    setShowNewChatDialog,
    handleMaximize,
    chatsStatus,
    getChatInfo,
}: NewChatProps) {
    const [searchTerm, setSearchTerm] = useState("");
    const { user, users } = useSelector((state: RootState) => state.auth);
    const { channels, groups } = useSelector((state: RootState) => state.chats);

    const getFilteredChats = () => {
        const searchLower = searchTerm.toLowerCase();

        // Direct Messages from users list
        const directMessages =
            users
                ?.filter((u) => u.id !== user?.id)
                .map((otherUser) => ({
                    ...otherUser,
                    type: "dm",
                    id: `dm_${[user?.id, otherUser.id].sort().join("_")}`,
                }))
                .filter((chat) => {
                    const name = `${chat.name?.first} ${chat.name?.last}`;
                    return name.toLowerCase().includes(searchLower);
                }) || [];

        // Channels
        const filteredChannels = channels.list
            .map((channel) => ({ ...channel, type: "channel" }))
            .filter((chat) => chat.name.toLowerCase().includes(searchLower));

        // Groups
        const filteredGroups = groups.list
            .map((group) => ({ ...group, type: "group" }))
            .filter((chat) => chat.name.toLowerCase().includes(searchLower));

        return {
            directMessages,
            channels: filteredChannels,
            groups: filteredGroups,
        };
    };

    function chathasNewMess(id: string, type: ChatTypes) {
        const chatInfo = getChatInfo(id, type);

        return type == "channel"
            ? chatsStatus?.channel?.includes(`${id}`)
                ? id
                : false
            : type == "group"
                ? chatsStatus?.group?.includes(`${id}`)
                    ? id
                    : false
                : type == "dm"
                    ? chatsStatus?.dm?.includes(
                        `dm_${[chatInfo.id, user?.id].sort().join("_")}`
                    )
                        ? id
                        : false
                    : false;
    }

    return (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg   mr-4 border dark:border-gray-700 border-gray-200"
            style={{ height: '55vh', width: '370px' }}>
            <div className="w-full flex  items-center pt-3 px-2">
                <div className="border-b m-3 dark:border-gray-700 flex items-center space-x-2 bg-gray-100 dark:bg-gray-700 rounded-full px-3 w-full">
                    <Search className="w-4 h-4 text-gray-500" />
                    <input
                        type="text"
                        placeholder="Search chats..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="bg-transparent focus:outline-none flex-1 border-0 ring-0 focus:ring-0 placeholder:text-sm pl-0 text-sm py-1"
                    />
                </div>
                <X
                    className="w-6 h-6 mr-3 cursor-pointer hover:text-gray-100"
                    onClick={() => setShowNewChatDialog(false)}
                />
            </div>

            <div className="max-h-[23.4rem] min-h-[24.1rem]  overflow-y-auto custom-scrollbar">
                {/* Direct Messages Section */}
                <div className="px-3 py-2 flex-1">
                    <h3 className="text-xs font-semibold text-gray-500 uppercase mb-2">
                        Direct Messages
                    </h3>
                    {getFilteredChats().directMessages?.length ? (
                        getFilteredChats().directMessages?.map((chat) => {
                            return (
                                <div
                                    key={chat.id}
                                    className="relative flex items-center space-x-2 p-2 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer rounded-lg"
                                    onClick={() => {
                                        handleMaximize(chat.id, "dm");
                                        setShowNewChatDialog(false);
                                        setSearchTerm("");
                                    }}
                                >
                                    {chat.avatar ? (
                                        <img
                                            src={chat.avatar || "/user-avatar.png"}
                                            alt={chat.name?.first}
                                            className="w-6 h-6 rounded-full object-cover"
                                        />
                                    ) : (
                                        <div className="w-6 h-6 text-xs rounded-full border dark:border-gray-300 border-gray-500 shadow-md flex items-center justify-center bg-primary-500 text-white">
                                            <span className="capitalize">
                                                {chat.name?.first?.[0]}
                                            </span>
                                            {chat.name?.last?.[0]}
                                        </div>
                                    )}
                                    <span className="font-medium text-sm capitalize">{`${chat.name?.first} ${chat.name?.last}`}</span>
                                    {chathasNewMess(chat.id, "dm") ? (
                                        <div className="absolute bottom-3 right-3 w-2 h-2 text-xs inline-flex font-medium bg-red-400 text-white rounded-full "></div>
                                    ) : null}
                                </div>
                            );
                        })
                    ) : (
                        <div className="w-fit mx-auto text-xs px-4 py-10 opacity-60">
                            No users found.
                        </div>
                    )}
                </div>

                {/* Separator */}
                <div className="h-px bg-gray-200 dark:bg-gray-700 mx-3"></div>

                {/* Channels Section */}
                <div className="px-3 py-2">
                    <h3 className="text-xs font-semibold text-gray-500 uppercase mb-2">
                        Channels
                    </h3>
                    {getFilteredChats().channels?.length ? (
                        getFilteredChats().channels.map((channel) => (
                            <div
                                key={channel._id}
                                className="relative flex items-center space-x-3 p-2 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer rounded-lg"
                                onClick={() => {
                                    handleMaximize(channel._id, "channel");
                                    setShowNewChatDialog(false);
                                    setSearchTerm("");
                                }}
                            >
                                <span className="font-medium text-sm capitalize">
                                    # {channel.name}
                                </span>
                                {chathasNewMess(channel._id, "channel") ? (
                                    <div className="absolute bottom-3 right-3 w-2 h-2 text-xs inline-flex font-medium bg-red-400 text-white rounded-full "></div>
                                ) : null}
                            </div>
                        ))
                    ) : (
                        <div className="w-fit mx-auto text-xs px-4 py-10 opacity-60">
                            No channels found.
                        </div>
                    )}
                </div>

                {/* Separator */}
                <div className="h-px bg-gray-200 dark:bg-gray-700 mx-3"></div>

                {/* Groups Section */}
                <div className="px-3 py-2">
                    <h3 className="text-xs font-semibold text-gray-500 uppercase mb-2">
                        Groups
                    </h3>
                    {getFilteredChats().groups?.length ? (
                        getFilteredChats().groups?.map((group) => (
                            <div
                                key={group._id}
                                className="relative flex items-center space-x-2 p-2 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer rounded-lg"
                                onClick={() => {
                                    handleMaximize(group._id, "group");
                                    setShowNewChatDialog(false);
                                    setSearchTerm("");
                                }}
                            >
                                <img
                                    src="/group-default.jpg"
                                    alt={group.name}
                                    className="w-6 h-6 rounded-full object-cover"
                                />
                                <span className="font-medium text-sm capitalize">
                                    {group.name}
                                </span>
                                {chathasNewMess(group._id, "group") ? (
                                    <div className="absolute bottom-3 right-3 w-2 h-2 text-xs inline-flex font-medium bg-red-400 text-white rounded-full "></div>
                                ) : null}
                            </div>
                        ))
                    ) : (
                        <div className="w-fit mx-auto text-xs px-4 py-10 opacity-60">
                            No groups found.
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
