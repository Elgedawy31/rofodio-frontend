import {
  Paperclip,
  Phone,
  Video,
  Users,
  ChevronDown,
  ChevronUp,
  Files,
} from "lucide-react";
import { useEffect, useState, useRef } from "react";
import { useSelector, useDispatch } from "react-redux";
import { setActiveChatAndSync } from "@rofodio/store/chats-slice";
import { useVideoCall } from "host/videoCall-context";
import { AppDispatch, RootState } from "../../store/Store";
import { selectChat } from "@rofodio/utils/messages";
import UserAvatar from "@rofodio/ui/user-avatar";

interface MessagesHeaderProps {
  msgSidebarOpen: boolean;
  setMsgSidebarOpen: React.Dispatch<React.SetStateAction<boolean>>;
  setAttachmentsSidebarOpen: React.Dispatch<
    React.SetStateAction<"attachments" | "files" | "">
  >;
}

function MessagesHeader({
  msgSidebarOpen,
  setMsgSidebarOpen,
  setAttachmentsSidebarOpen,
}: MessagesHeaderProps) {
  const { activeChat } = useSelector((state: RootState) => state.chats);
  const { users = [], user: signedUser } = useSelector(
    (state: RootState) => state.auth
  );
  const [open, setIsopen] = useState(false);
  const dispatch = useDispatch<AppDispatch>();
  const menuRef = useRef<HTMLDivElement>(null);

  const { callAccepted, callEnded, callUser } = useVideoCall();

  const getUser2Avatar = (userId: string) => {
    const user = users?.find((u) => u.id === userId);
    if (!user?.avatar) {
      return null;
    } else {
      return user?.avatar;
    }
  };

  const renderChatImage = () => {
    if (!activeChat.type || !activeChat.id) {
      return null;
    }

    if (activeChat.type === "dm") {
      const otherUserId =
        activeChat?.id.split("_")[2] == signedUser?.id
          ? activeChat?.id?.split("_")[1]
          : activeChat?.id?.split("_")[2];
      return (
        <div className="flex -space-x-3 -ml-px">
          {getUser2Avatar(otherUserId) ? (
            <img
              className="rounded-full border-2 border-white dark:border-gray-800 box-content w-10 h-10"
              src={getUser2Avatar(otherUserId) || ""}
              width="32"
              height="32"
              alt="User 2"
            />
          ) : (
            <UserAvatar
              userName={{
                name: {
                  first: signedUser?.name?.first || "",
                  last: signedUser?.name?.last || "",
                },
              }}
              height="h-10"
              width="w-10"
              textSize="text-lg"
            />
          )}
        </div>
      );
    } else {
      return activeChat.type === "channel" ? (
        <span className="text-2xl">#</span>
      ) : (
        <svg
          className="shrink-0 fill-current text-gray-400 dark:text-gray-500"
          width="22"
          height="22"
          viewBox="0 0 19 19"
        >
          {/* SVG path for group icon */}
          <path d="M11.335 15.004h-6.67A2.67 2.67 0 012 12.337V3.67A2.67 2.67 0 014.667 1h6.67A2.67 2.67 0 0114 3.67v1.333H8.667A2.67 2.67 0 006 7.67v6.667a2.67 2.67 0 002.667 2.667h2.668zM14.667 7H8.334a.667.667 0 00-.667.667v6.666c0 .369.299.667.667.667h6.333A2.67 2.67 0 0017 12.337V9.67A2.67 2.67 0 0014.667 7z" />
        </svg>
      );
    }
  };

  useEffect(() => {
    if (activeChat?.members?.length < 1) {
      setIsopen(false);
    }
  }, [activeChat]);

  const handleCallUser = (type: "audio" | "video") => {
    if (activeChat?.id && activeChat.type === "dm") {
      const otherUserId =
        activeChat.id.split("_")[2] == signedUser?.id
          ? activeChat.id.split("_")[1]
          : activeChat.id.split("_")[2];

      callUser(otherUserId, type);
    }
  };

  useEffect(() => {
    const handleClickOutside = (event: Event): void => {
      if (menuRef.current && !menuRef.current.contains(event?.target as Node)) {
        setIsopen(false);
      }
    };

    if (open) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [open]);

  return (
    <div className="sticky top-16 z-50">
      <div className="flex items-center justify-between before:absolute before:inset-0 before:backdrop-blur-md before:bg-gray-50/90 dark:before:bg-[#151D2C]/90 before:-z-10 border-b border-gray-200 dark:border-gray-700/60 px-4 sm:px-6 md:px-5 h-16">
        <div className="flex items-center">
          <button
            className="md:hidden text-gray-400 hover:text-gray-500 mr-4"
            onClick={() => setMsgSidebarOpen(!msgSidebarOpen)}
            aria-controls="messages-sidebar"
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
          {renderChatImage()}{" "}
          <span className="ml-2 font-semibold capitalize">
            {" "}
            {activeChat?.name}
          </span>
          {/* Members menu */}
          {activeChat?.type === "dm" || !activeChat.id ? null : (
            <div
              ref={menuRef}
              onClick={() => setIsopen((prev) => !prev)}
              className="relative flex justify-around gap-1 z-50 cursor-pointer items-center bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700/60 hover:border-gray-300 dark:hover:border-gray-600 shadow-sm rounded-lg p-1.5 ml-4"
            >
              <Users size={17} />
              <span className="text-xs dark:bg-[#3c4450] bg-gray-300 w-5 flex justify-center items-center rounded-full">
                {activeChat?.members?.length}
              </span>
              {open ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
              {/* MENU  */}
              {open && (
                <div className="flex flex-col gap-y-1 min-w-32 absolute top-full mt-1 left-0 border border-gray-200 dark:border-gray-700/60 dark:bg-[#1f2937] bg-white rounded-lg  max-h-[20rem] overflow-y-auto custom-scrollbar z-50 py-1">
                  {activeChat?.members.map((member, index) => (
                    <div
                      key={index}
                      className="capitalize text-xs whitespace-nowrap hover:bg-gray-400 hover:bg-opacity-10 px-2 py-1"
                      onClick={() =>
                        selectChat(
                          member.id,
                          signedUser,
                          users,
                          dispatch,
                          setActiveChatAndSync,
                          setMsgSidebarOpen
                        )
                      }
                    >
                      {member?.name}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
        {/* ============================================================================== */}
        {!activeChat.id ? null : (
          <div className="flex">
            {activeChat.type !== "dm" ? (
              <div
                className="flex gap-1 shrink-0 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700/60 hover:border-gray-300 dark:hover:border-gray-600 shadow-sm p-1.5 mx-3 cursor-pointer"
                onClick={() =>
                  setAttachmentsSidebarOpen((prev) =>
                    prev === "files" ? "" : "files"
                  )
                }
              >
                <Files size={14} />
                <span className="text-xs">Files</span>
              </div>
            ) : null}

            <div
              className="flex gap-1 shrink-0 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700/60 hover:border-gray-300 dark:hover:border-gray-600 shadow-sm p-1.5 mx-3 cursor-pointer"
              onClick={() =>
                setAttachmentsSidebarOpen((prev) =>
                  prev === "attachments" ? "" : "attachments"
                )
              }
            >
              <Paperclip size={14} />
              <span className="text-xs">Attachments</span>
            </div>
            {activeChat.type === "dm" ? (
              <>
                <button
                  className="p-1.5 shrink-0 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700/60 hover:border-gray-300 dark:hover:border-gray-600 shadow-sm ml-2"
                  onClick={() => handleCallUser("audio")}
                  disabled={callAccepted && !callEnded}
                >
                  <Phone
                    size={17}
                    className={`cursor-pointer text-primary-500`}
                  />
                </button>
                <button
                  className="p-1.5 shrink-0 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700/60 hover:border-gray-300 dark:hover:border-gray-600 shadow-sm ml-2"
                  onClick={() => handleCallUser("video")}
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
      </div>
    </div>
  );
}

export default MessagesHeader;
