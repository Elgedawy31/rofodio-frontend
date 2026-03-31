import { RootState } from "../../store/Store";
import { useSelector } from "react-redux";
import React, { useRef } from "react";
import { ActiveChat, Message } from "@rofodio/types/messages";
import useClickOutside from "../../hooks/useClickOutside";


interface MsgSettingsMenuProps {
  msg: Message;
  messagesCount:number
  reversed:boolean
  index: number;
  activeChat: ActiveChat;
  handleSeenList: (e: React.MouseEvent<HTMLLIElement>, msg: Message) => void;
  handleForward: (e: React.MouseEvent<HTMLLIElement>, msg: Message) => void;
  handleReplyToMsg: (e: React.MouseEvent<HTMLLIElement>, msg: Message) => void;
  setIsSettingsMenuOpen: (id: string) => void;
  handleAttach: (e: React.MouseEvent<HTMLLIElement>, msg: Message) => void;
  handlePinMessage: (e: React.MouseEvent<HTMLLIElement>, msg: Message) => void;
  handleEdit: (e: React.MouseEvent<HTMLLIElement>, msg: Message) => void;
  handleDelete: (e: React.MouseEvent<HTMLLIElement>, msg: Message) => void;
}

export default function MsgSettingsMenu({
  msg,
  messagesCount,
  reversed,
  index,
  activeChat,
  handleSeenList,
  handleForward,
  handleReplyToMsg,
  setIsSettingsMenuOpen,
  handleAttach,
  handlePinMessage,
  handleEdit,
  handleDelete,
}: MsgSettingsMenuProps) {
  const { user } = useSelector((state: RootState) => state.auth);
  const menuRef = useRef<HTMLUListElement>(null);

  // Use the custom hook to handle clicks outside the menu
  useClickOutside(menuRef, () => {
    setIsSettingsMenuOpen("");
  });

  const isLastMsg = reversed && index == 0 ? true : !reversed && index == messagesCount -1 ? true : false

  return (
    <ul
      ref={menuRef}
      className={`absolute right-0 ${
        isLastMsg  ? " bottom-[115%]" : "top-[115%]"
      } z-[99999]  text-black dark:text-white bg-white dark:bg-gray-700 flex flex-col items-start  text-[0.7rem] font-semibold rounded-lg  px-1 py-0.5 w-20 border border-gray-300 dark:border-gray-600 shadow`}
    >
      {msg?.senderId._id == user?.id && activeChat.type != "dm" ? (
        <li
          className="text-start w-full hover:bg-primary-200 dark:hover:bg-primary-600 p-0.5 rounded"
          onClick={(e) => handleSeenList(e, msg)}
        >
          Info
        </li>
      ) : null}
      <li
        className="text-start w-full hover:bg-primary-200 dark:hover:bg-primary-600 p-0.5 rounded"
        onClick={(e) => handleForward(e, msg)}
      >
        Forward
      </li>
      <li
        className="text-start w-full hover:bg-primary-200 dark:hover:bg-primary-600 p-0.5 rounded"
        onClick={(e) => {
          handleReplyToMsg(e, msg);
          setIsSettingsMenuOpen("");
        }}
      >
        Reply
      </li>
      <li
        className="text-start w-full hover:bg-primary-200 dark:hover:bg-primary-600 p-0.5 rounded"
        onClick={(e) => handleAttach(e, msg)}
      >
        Attach
      </li>
      <li
        className="text-start w-full hover:bg-primary-200 dark:hover:bg-primary-600 p-0.5 rounded"
        onClick={(e) => handlePinMessage(e, msg)}
      >
        Pin
      </li>
      {msg?.senderId._id == user?.id && !msg?.forwardedFrom ? (
        <>
          <li
            className="text-start w-full hover:bg-primary-200 dark:hover:bg-primary-600 p-0.5 rounded"
            onClick={(e) => handleEdit(e, msg)}
          >
            Edit
          </li>
          <li
            className="text-start w-full hover:bg-primary-200 dark:hover:bg-primary-600 p-0.5 rounded"
            onClick={(e) => handleDelete(e, msg)}
          >
            Delete
          </li>{" "}
        </>
      ) : null}
    </ul>
  );
}
