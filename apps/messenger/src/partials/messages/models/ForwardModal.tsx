import { Channel, Chat, Group } from "@rofodio/types/messages";
import { RootState } from "@/store/Store";
import { useState } from "react";
import { useSelector } from "react-redux";

interface ForwardModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (to: Chat) => void;
  floating: boolean;
}

export default function ForwardModal({
  isOpen,
  onClose,
  onSubmit,
  floating,
}: ForwardModalProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const { users } = useSelector((state: RootState) => state.auth);
  const { channels, groups } = useSelector((state: RootState) => state.chats);

  const filteredUsers = users?.filter(
    (u) =>
      u.name.first.toLowerCase().startsWith(searchTerm.toLowerCase()) ||
      u.name.last.toLowerCase().startsWith(searchTerm.toLowerCase())
  );

  const filteredChannels =
    channels?.list?.filter((channel: Channel) =>
      channel.name.toLowerCase().startsWith(searchTerm.toLowerCase())
    ) || [];

  const filteredGroups =
    groups?.list?.filter((group: Group) =>
      group.name.toLowerCase().startsWith(searchTerm.toLowerCase())
    ) || [];

  if (!isOpen) return null;

  return (
    <div className="absolute inset-0 bg-black/10 z-50 transition-opacity overflow-x-hidden">
      <div
        className={` overflow-y-scroll custom-scrollbar absolute ${
          floating ? "top-0" : "bottom-0 max-h-[80%]"
        } left-0 right-0 bg-white dark:bg-gray-800/95 rounded-t-xl transform transition-transform duration-300 ease-in-out ${
          isOpen ? "translate-y-0" : "translate-y-full"
        }`}
      >
        <div className="p-4 overflow-x-hidden ">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold dark:text-gray-200">
              Forward to
            </h2>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
            >
              <svg
                className="w-6 h-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          <div className="relative mb-4 overflow-x-hidden">
            <input
              type="text"
              placeholder="Search..."
              className="form-input w-full pl-9 bg-white dark:bg-gray-800"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <button
              className="absolute inset-0 right-auto group"
              type="submit"
              aria-label="Search"
            >
              <svg
                className="shrink-0 fill-current text-gray-400 dark:text-gray-500 group-hover:text-gray-500 dark:group-hover:text-gray-400 ml-3 mr-2"
                width="16"
                height="16"
                viewBox="0 0 16 16"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path d="M7 14c-3.86 0-7-3.14-7-7s3.14-7 7-7 7 3.14 7 7-3.14 7-7 7zM7 2C4.243 2 2 4.243 2 7s2.243 5 5 5 5-2.243 5-5-2.243-5-5-5z" />
                <path d="M15.707 14.293L13.314 11.9a8.019 8.019 0 01-1.414 1.414l2.393 2.393a.997.997 0 001.414 0 .999.999 0 000-1.414z" />
              </svg>
            </button>
          </div>

          <div className="overflow-x-hidden ">
            {/* Direct Messages */}
            <div className="mb-6">
              <div className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase mb-3">
                Direct messages
              </div>
              <ul className="mb-6">
                {filteredUsers?.length ? (
                  filteredUsers?.map((user) => (
                    <li key={user.id} className="-mx-2 px-2">
                      <button
                        className="flex items-center justify-between w-full p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-700"
                        onClick={() => onSubmit({ type: "dm", id: user.id })}
                      >
                        <div className="flex items-center">
                          {user.avatar ? (
                            <img
                              className={`${
                                floating ? " w-6 h-6 " : " w-8 h-8 "
                              } rounded-full mr-2`}
                              src={user.avatar}
                              alt={`${user.name.first} avatar`}
                            />
                          ) : (
                            <div
                              className={`${
                                floating ? " w-6 h-6 " : " w-8 h-8 "
                              } mr-2 capitalize rounded-full border dark:border-gray-300 border-gray-500 shadow-md flex items-center justify-center bg-primary-500 text-white text-sm`}
                            >
                              {user.name.first[0]}
                              {user.name.last[0]}
                            </div>
                          )}
                          <span className="text-sm font-medium text-gray-800 dark:text-gray-100">
                            {user.name.first} {user.name.last}
                          </span>
                        </div>
                      </button>
                    </li>
                  ))
                ) : (
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    No users found
                  </span>
                )}
              </ul>
            </div>

            {/* Channels */}
            <div className="mb-6">
              <div className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase mb-3">
                Channels
              </div>
              <ul className="mb-6">
                {filteredChannels?.length ? (
                  filteredChannels.map((channel) => (
                    <li key={channel._id} className="-mx-2 px-2">
                      <button
                        className="flex items-center w-full p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-700"
                        onClick={() =>
                          onSubmit({ type: "channel", id: channel._id })
                        }
                      >
                        <div className="flex items-center">
                          <span className="text-lg font-bold text-gray-800 dark:text-gray-100 mr-2">
                            #
                          </span>
                          <span className="text-sm font-medium text-gray-800 dark:text-gray-100">
                            {channel.name}
                          </span>
                        </div>
                      </button>
                    </li>
                  ))
                ) : (
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    No channels found
                  </span>
                )}
              </ul>
            </div>

            {/* Groups */}
            <div className="mb-6">
              <div className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase mb-3">
                Groups
              </div>
              <ul className="mb-6">
                {filteredGroups?.length ? (
                  filteredGroups.map((group) => (
                    <li key={group._id} className="-mx-2 px-2">
                      <button
                        className="flex items-center w-full p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-700"
                        onClick={() =>
                          onSubmit({ type: "group", id: group._id })
                        }
                      >
                        <div className="flex items-center">
                          <svg
                            className="shrink-0 fill-current text-gray-400 dark:text-gray-500 mr-2"
                            width="19"
                            height="19"
                            viewBox="0 0 19 19"
                          >
                            <path d="M11.335 15.004h-6.67A2.67 2.67 0 012 12.337V3.67A2.67 2.67 0 014.667 1h6.67A2.67 2.67 0 0114 3.67v1.333H8.667A2.67 2.67 0 006 7.67v6.667a2.67 2.67 0 002.667 2.667h2.668zM14.667 7H8.334a.667.667 0 00-.667.667v6.666c0 .369.299.667.667.667h6.333A2.67 2.67 0 0017 12.337V9.67A2.67 2.67 0 0014.667 7z" />
                          </svg>
                          <span className="text-sm font-medium text-gray-800 dark:text-gray-100">
                            {group.name}
                          </span>
                        </div>
                      </button>
                    </li>
                  ))
                ) : (
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    No groups found
                  </span>
                )}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
