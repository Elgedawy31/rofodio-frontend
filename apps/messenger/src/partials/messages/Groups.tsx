import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { setActiveChatAndSync } from "@rofodio/store/chats-slice";
import { Pencil } from "lucide-react";
import socket from "@rofodio/utils/socket-service";
import { Group, Message } from "@rofodio/types/messages";
import { AppDispatch, RootState } from "../../store/Store";
import { getChatsStatus } from "@rofodio/utils/utils";

function Groups({
  setMsgSidebarOpen,
  openModal,
  handleEditClick,
  setMsgReplyingTo,
}: {
  setMsgSidebarOpen: (isOpen: boolean) => void;
  openModal: () => void;
  handleEditClick: (e: React.MouseEvent, group: Group) => void;
  setMsgReplyingTo: React.Dispatch<React.SetStateAction<Message | null>>;
}) {
  const dispatch = useDispatch<AppDispatch>();
  const { groups, searchTerm, activeChat } = useSelector(
    (state: RootState) => state.chats
  );
  const { user } = useSelector((state: RootState) => state.auth);

  const filteredGroups =
    groups.list?.filter((group) =>
      group.name.toLowerCase().startsWith(searchTerm.toLowerCase())
    ) || [];

  function selectChat(groupId: string) {
    setMsgReplyingTo(null);
    dispatch(setActiveChatAndSync({ type: "group", id: groupId }));
    socket?.emit("joinConversation", {
      conversationId: groupId,
      conversationType: "group",
    });
    setMsgSidebarOpen(false);
  }

  const chatsStatus = getChatsStatus();

  return (
    <div className="mt-6">
      <div className="flex justify-between items-center text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase mb-3">
        <span className="font-bold">Groups</span>
        <svg
          onClick={openModal}
          aria-controls="create-entity-modal"
          className="cursor-pointer w-4 h-4 fill-current hover:text-primary-600"
          viewBox="0 0 19 19"
        >
          <path d="M15 7H9V1c0-.6-.4-1-1-1S7 .4 7 1v6H1c-.6 0-1 .4-1 1s.4 1 1 1h6v6c0 .6.4 1 1 1s1-.4 1-1V9h6c.6 0 1-.4 1-1s-.4-1-1-1z" />
        </svg>
      </div>
      <ul className="mb-6 pr-1 pl-2">
        {filteredGroups.length > 0 ? (
          filteredGroups.map((group) => {
            const grouphasNewMess =
              chatsStatus?.group?.includes(`${group._id}`) || false;

            return (
              <li
                key={group._id}
                className="-mx-2"
                onClick={() => selectChat(group._id)}
              >
                <button
                  className={`flex items-center justify-between w-full p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-700 ${activeChat.id === group._id
                    ? "bg-gray-100 dark:bg-gray-700"
                    : ""
                    } my-1`}
                >
                  <div className="flex items-center w-full">
                    <div className="truncate flex justify-between items-center w-full">
                      <span className="flex gap-2 items-center text-sm font-medium text-gray-800 dark:text-gray-100 max-w-[90%] overflow-clip">
                        <svg
                          className="shrink-0 fill-current text-gray-400 dark:text-gray-500"
                          width="19"
                          height="19"
                          viewBox="0 0 19 19"
                        >
                          {/* SVG path for group icon */}
                          <path d="M11.335 15.004h-6.67A2.67 2.67 0 012 12.337V3.67A2.67 2.67 0 014.667 1h6.67A2.67 2.67 0 0114 3.67v1.333H8.667A2.67 2.67 0 006 7.67v6.667a2.67 2.67 0 002.667 2.667h2.668zM14.667 7H8.334a.667.667 0 00-.667.667v6.666c0 .369.299.667.667.667h6.333A2.67 2.67 0 0017 12.337V9.67A2.67 2.67 0 0014.667 7z" />
                        </svg>
                        <span>{group.name}</span>
                      </span>
                      <div className="flex gap-4 items-center">
                        {grouphasNewMess ? (
                          <div className="text-xs inline-flex font-medium bg-primary-400 text-white rounded-full w-2 h-2"></div>
                        ) : null}
                        {(user?.isWorkspaceAdmin ||
                          group?.createdBy?._id === user?.id) && (
                            <Pencil
                              size={16}
                              className="hover:text-primary-600 cursor-pointer"
                              aria-controls="edit-group-modal"
                              onClick={(e) => handleEditClick(e, group)}
                            />
                          )}
                      </div>
                    </div>
                  </div>
                  {group.hasNewMessages && (
                    <div className="flex items-center ml-2">
                      <div className="w-2 h-2 bg-primary-400 rounded-full"></div>
                    </div>
                  )}
                </button>
              </li>
            );
          })
        ) : groups.isLoading ? (
          <li className="w-fit mx-auto text-xs px-4">Loading Groups...</li>
        ) : groups.error ? (
          <li className="w-fit mx-auto text-xs px-4 text-red-400">
            {groups.error.name} {groups.error.message || "An error occurred"}
          </li>
        ) : (
          <li className="w-fit mx-auto text-xs px-4 opacity-60">
            No groups found.
          </li>
        )}
      </ul>
    </div>
  );
}

export default Groups;
