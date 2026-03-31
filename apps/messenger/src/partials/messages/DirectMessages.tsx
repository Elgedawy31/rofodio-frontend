import { useSelector, useDispatch } from "react-redux";
import { setActiveChatAndSync } from "@rofodio/store/chats-slice";
import { AppDispatch, RootState } from "../../store/Store";
import { Message } from "@rofodio/types/messages";
import { selectChat } from "@rofodio/utils/messages";
import { getChatsStatus } from "@rofodio/utils/utils";

function DirectMessages({
  setMsgSidebarOpen,
  setMsgReplyingTo,
}: {
  setMsgSidebarOpen: React.Dispatch<React.SetStateAction<boolean>>;
  setMsgReplyingTo: React.Dispatch<React.SetStateAction<Message | null>>;
}) {
  const dispatch = useDispatch<AppDispatch>();
  const { activeChat, searchTerm } = useSelector(
    (state: RootState) => state.chats
  );
  const { users, user: signedUser } = useSelector(
    (state: RootState) => state.auth
  );

  const getFullName = (name: string | Record<string, string>) => {
    if (typeof name === "string") {
      return name;
    }
    if (name && typeof name === "object") {
      return `${name.first || ""} ${name.last || ""}`.trim();
    }
    return "Unknown User";
  };

  const filteredUsers = users?.filter((user) => {
    const fullName = getFullName(user.name).toLowerCase();
    return fullName.startsWith(searchTerm.toLowerCase());
  });

  const chatsStatus = getChatsStatus();

  return (
    <div className="mt-5 max-h-[300px] overflow-y-auto custom-scrollbar overflow-x-hidden mr-1">
      <div className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase mb-3">
        Direct messages
      </div>
      <ul className="mb-6 pr-4 pl-2">
        {filteredUsers?.length ? (
          filteredUsers.map((user) => {
            const chathasNewMess =
              chatsStatus?.dm?.includes(
                `dm_${[signedUser?.id, user.id].sort().join("_")}`
              ) || false;

            return (
              <li key={user.id} className="-mx-2">
                <button
                  className={`flex items-center justify-between w-full p-2 rounded-lg ${(activeChat.type === "dm" &&
                      activeChat.id ==
                      `dm_${[signedUser?.id, user.id].sort().join("_")}`) ||
                      (activeChat.type === "dm" && activeChat.id === user.id)
                      ? "bg-gray-100 dark:bg-gray-700"
                      : ""
                    }
                  
                  `}
                  onClick={() => {
                    setMsgReplyingTo(null)
                    selectChat(
                      user.id,
                      signedUser,
                      users,
                      dispatch,
                      setActiveChatAndSync,
                      setMsgSidebarOpen
                    )
                  }}
                >
                  <div className="flex items-center truncate justify-between w-full">
                    <div className="flex">
                      {user.avatar ? (
                        <img
                          className="w-6 h-6 rounded-full mr-2 object-fit"
                          src={user.avatar || "/user-avatar.png"}
                          alt={`${getFullName(user.name)} avatar`}
                        />
                      ) : (
                        <div className="w-6 h-6 mr-2 capitalize rounded-full border dark:border-gray-300 border-gray-500 shadow-md flex items-center justify-center bg-primary-500 text-white text-xs">
                          {user?.name?.first[0]}
                          {user?.name?.last[0]}
                        </div>
                      )}
                      <div className="truncate ">
                        <span className="text-sm font-medium text-gray-800 dark:text-gray-100 capitalize">
                          {getFullName(user.name)}
                        </span>
                      </div>
                    </div>
                  </div>
                  {chathasNewMess ? (
                    <div className="text-xs inline-flex font-medium bg-primary-400 text-white rounded-full w-2 h-2"></div>
                  ) : null}
                </button>
              </li>
            );
          })
        ) : (
          <li className="mx-auto w-fit text-xs opacity-60">No users found.</li>
        )}
      </ul>
    </div>
  );
}

export default DirectMessages;
