import { ChatInfo, ChatTypes } from "@rofodio/types/messages";
interface MinimizedChatProps {
  id: string;
  chatInfo: ChatInfo;
  avatar: string;
  chathasNewMess: boolean | string;
  type: ChatTypes;
  handleMaximize: (id: string, type: ChatTypes) => void;
}

export default function MinimizedChat({
  id,
  chatInfo,
  avatar,
  chathasNewMess,
  type,
  handleMaximize,
}: MinimizedChatProps) {
  return (
    <div
      key={id}
      className="w-12 h-12 rounded-full cursor-pointer hover:opacity-90 transition-opacity relative"
      onClick={() => handleMaximize(id, type)}
    >
      {chatInfo?.avatar ? (
        <img
          src={avatar}
          // @ts-expect-error ignore for now
          alt={type === "dm" ? chatInfo?.name?.first : chatInfo?.name}
          className="w-full h-full rounded-full object-cover border-2 border-white dark:border-gray-800"
        />
      ) : (
        <div className="w-full h-full uppercase rounded-full border-2 border-white dark:border-gray-800 shadow-md flex items-center justify-center bg-primary-500 text-white">
          {type === "dm" && chatInfo?.name?.first?.[0]}
          {type === "dm" && chatInfo?.name?.last?.[0]}
          {/* @ts-expect-error ignore for now */}
          {type === "channel" && chatInfo?.name?.[0]}
          {/* @ts-expect-error ignore for now */}
          {type === "group" && chatInfo?.name?.[0]}
        </div>
      )}

      {chathasNewMess === id ? (
        <div className="absolute bottom-0 right-0 w-3 h-3 text-xs inline-flex font-medium bg-red-400 text-white rounded-full "></div>
      ) : null}
    </div>
  );
}
