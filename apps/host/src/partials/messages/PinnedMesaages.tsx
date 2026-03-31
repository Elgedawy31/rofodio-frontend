import { useState } from "react";
import { truncateMessage } from "@rofodio/utils/utils";
import { Pin } from "lucide-react";
import { useSelector, useDispatch } from "react-redux";
import { Tooltip } from "@heroui/react";
import { unpinMessage } from "@rofodio/store/chats-slice";
import { AppDispatch, RootState } from "../../store/Store";
import { ChatTypes } from "@rofodio/types/messages";

export default function PinnedMesaages({
  showToast,
  floating,
  chatType,
  chatId,
}: {
  showToast: (message: string, type: string) => void;
  floating: boolean;
  chatType: ChatTypes;
  chatId: string;
}) {
  const { messages } = useSelector((state: RootState) => state.chats);
  const [hoveredMessageId, setHoveredMessageId] = useState<string | null>(null);
  const [hoverTimer, setHoverTimer] = useState<NodeJS.Timeout | null>(null);
  const dispatch = useDispatch<AppDispatch>();

  const handleUnPinMessage = async (messageId: string) => {
    if (!messageId) return;

    try {
      const result = await dispatch(unpinMessage({ messageId })).unwrap();
      if (result.success) {
        showToast("Message unpinned successfully", "success");
      }
    } catch (error: any) {
     
      showToast(
        error.response?.data?.message || "Failed to unpin message",
        "error"
      );
    }
  };

  const handleMouseEnter = (messageId: string) => {
    const timer = setTimeout(() => {
      setHoveredMessageId(messageId);
    }, 1000);
    setHoverTimer(timer);
  };

  const handleMouseLeave = () => {
    if (hoverTimer) clearTimeout(hoverTimer);
    setHoveredMessageId(null);
  };

  return (
    <div
      className={`fixed ${
        floating ? "w-[19.5rem]" : "w-full"
      } z-[9999999999999999] backdrop-blur-md bg-white/30 dark:bg-gray-800/30 border-b dark:border-gray-700 p-2 flex flex-col overflow-y-auto custom-scroll max-h-12`}
    >
      {messages[chatType][chatId].pinnedMessages?.length > 1 && (
        <div className="fixed top-1 right-1 opacity-70 mx-auto text-xs dark:bg-gray-600 bg-gray-400 text-white text-center font-bold rounded-lg w-4 h-4">
          {messages[chatType][chatId].pinnedMessages?.length}
        </div>
      )}
      {messages[chatType][chatId].pinnedMessages.map((msg) => (
        <div
          key={msg?._id || Math.random()}
          onMouseEnter={() => handleMouseEnter(msg?._id ||'')}
          onMouseLeave={handleMouseLeave}
        >
          <Tooltip
            content={msg?.content}
            placement="bottom"
            isOpen={hoveredMessageId === msg?._id}
          >
            <div className="flex items-center justify-between rounded-lg p-2 shadow-sm">
              <div className="flex items-center gap-2">
                <Pin size={16} />
                <span className="text-sm font-bold text-gray-600 dark:text-gray-300">
                  {truncateMessage(msg?.content, floating ? 20 : 50)}
                </span>
              </div>
              <button
                onClick={() => handleUnPinMessage(msg?._id || '')}
                className="text-xs font-semibold text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 mr-2"
              >
                Unpin
              </button>
            </div>
          </Tooltip>
        </div>
      ))}
    </div>
  );
}
