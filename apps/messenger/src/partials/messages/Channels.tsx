import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { setActiveChatAndSync } from "@rofodio/store/chats-slice";
import { Pencil } from "lucide-react";
import socket from "@rofodio/utils/socket-service";
import { Channel, Message } from "@rofodio/types/messages";
import { AppDispatch, RootState } from "../../store/Store";
import { getChatsStatus } from "@rofodio/utils/utils";

function Channels({
  setMsgSidebarOpen,
  openModal,
  handleEditClick,
  setMsgReplyingTo,
}: {
  setMsgSidebarOpen: (open: boolean) => void;
  openModal: () => void;
  handleEditClick: (e: React.MouseEvent, channel: Channel) => void;
  setMsgReplyingTo: React.Dispatch<React.SetStateAction<Message | null>>;
}) {
  const dispatch = useDispatch<AppDispatch>();
  const { user } = useSelector((state: RootState) => state.auth);
  const { channels, searchTerm, activeChat } = useSelector(
    (state: RootState) => state.chats
  );

  const filteredChannels = channels?.list?.length
    ? channels.list.filter((channel) =>
      channel.name.toLowerCase().startsWith(searchTerm.toLowerCase())
    )
    : [];

  function selectChat(channelId: string) {
    setMsgReplyingTo(null);
    dispatch(setActiveChatAndSync({ type: "channel", id: channelId }));
    socket?.emit("joinConversation", {
      conversationId: channelId,
      conversationType: "channel",
    });
    setMsgSidebarOpen(false);
  }

  const chatsStatus = getChatsStatus();

  return (
    <div className="mt-6">
      <div className="flex justify-between items-center text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase mb-3">
        <span className="font-bold">Channels</span>
        {user?.isWorkspaceAdmin && (
          <svg
            onClick={openModal}
            className="cursor-pointer w-4 h-4 fill-current hover:text-primary-600"
            viewBox="0 0 19 19"
            aria-controls="create-entity-modal"
          >
            <path d="M15 7H9V1c0-.6-.4-1-1-1S7 .4 7 1v6H1c-.6 0-1 .4-1 1s.4 1 1 1h6v6c0 .6.4 1 1 1s1-.4 1-1V9h6c.6 0 1-.4 1-1s-.4-1-1-1z" />
          </svg>
        )}
      </div>
      <ul className="mb-6 pr-1 pl-2">
        {filteredChannels.length > 0 ? (
          filteredChannels.map((channel) => {
            const channelhasNewMess =
              chatsStatus?.channel?.includes(`${channel._id}`) || false;

            return (
              <li
                key={channel._id}
                className="-mx-2"
                onClick={() => selectChat(channel._id)}
              >
                <button
                  className={`flex items-center justify-between w-full p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-700 ${activeChat.id === channel._id
                    ? "bg-gray-100 dark:bg-gray-700"
                    : ""
                    } my-1`}
                >
                  <div className="flex items-center w-full">
                    <div className="truncate flex justify-between items-center w-full ">
                      <span className="flex gap-2 items-center text-sm font-medium text-gray-800 dark:text-gray-100 max-w-[90%] overflow-clip">
                        <span className="text-lg font-bold">#</span>
                        <span className="">{channel.name}</span>
                      </span>

                      <div className="flex gap-4 items-center">
                        {channelhasNewMess ? (
                          <div className="text-xs inline-flex font-medium bg-primary-400 text-white rounded-full w-2 h-2"></div>
                        ) : null}
                        {user?.isWorkspaceAdmin && (
                          <Pencil
                            size={16}
                            className="hover:text-primary-600 cursor-pointer"
                            aria-controls="edit-channel-modal"
                            onClick={(e) => handleEditClick(e, channel)}
                          />
                        )}
                      </div>
                    </div>
                  </div>
                </button>
              </li>
            );
          })
        ) : channels.isLoading ? (
          <li className="w-fit mx-auto text-xs px-4">Loading channels...</li>
        ) : channels.error ? (
          <li className="w-fit mx-auto text-xs px-4 text-red-400">
            {channels?.error?.message || "An error has occurred"}
          </li>
        ) : (
          <li className="w-fit mx-auto text-xs px-4 opacity-60">
            No channels found.
          </li>
        )}
      </ul>
    </div>
  );
}

export default Channels;
