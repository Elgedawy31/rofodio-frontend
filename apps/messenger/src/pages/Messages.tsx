import { useState, useEffect, useRef, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import MessagesSidebar from "../partials/messages/MessagesSidebar";
import MessagesHeader from "../partials/messages/MessagesHeader";
import MessagesBody from "../partials/messages/MessagesBody";
import MessagesFooter from "../partials/messages/MessagesFooter";
import AttachmentsSidebar from "../partials/messages/AttachmentsSidebar";
import FullScreenImage from "@rofodio/ui/full-screen-image";
import socket from "@rofodio/utils/socket-service";
import { useLocation } from "react-router-dom";
import {
  addNewMessage,
  setActiveChat,
  setActiveChatAndSync,
  setMessages,
  syncNotificationsWithLocalStorage,
  updateMessagesDelivered,
  updateMessagesSeen
} from "@rofodio/store/chats-slice";
import { Message } from "@rofodio/types/messages";
import { AppDispatch, RootState } from "../store/Store";

function Messages() {
  const dispatch = useDispatch<AppDispatch>();
  const { users = [], user: signedUser } = useSelector((state: RootState) => state.auth);
  const contentArea = useRef<HTMLDivElement | null>(null);
  const [msgSidebarOpen, setMsgSidebarOpen] = useState<boolean>(true);
  const [attachmentsSidebarOpen, setAttachmentsSidebarOpen] = useState<
    "attachments" | "files" | ""
  >("");
  const [msgReplyingTo, setMsgReplyingTo] = useState<Message | null>(null);
  const [fullScreenImage, setFullScreenImage] = useState<string | null>(null);
  const [isDesktop, setIsDesktop] = useState<boolean>(false);
  const location = useLocation()
  const channelId = location?.state?.channelId || null;
  const userId = location?.state?.userId || null; // For DM chats
  const chatType = location?.state?.chatType || "channel"; // Default to "channel" if not specified

  // Handle opening chat when channelId or userId is provided
  useEffect(() => {
    if (channelId && (chatType === "channel" || chatType === "group")) {
      // Clear any reply state
      setMsgReplyingTo(null);

      // Set active chat in Redux store
      dispatch(
        setActiveChatAndSync({
          type: chatType,
          id: channelId,
        })
      );

      // Join the conversation via socket
      socket?.emit("joinConversation", {
        conversationId: channelId,
        conversationType: chatType,
      });

      // Close sidebar on mobile
      if (!isDesktop) {
        setMsgSidebarOpen(false);
      }
    } else if (userId && chatType === "dm" && signedUser) {
      // Handle DM chat opening
      const chatUser = users?.find((u) => u.id === userId);
      const dmId = `dm_${[signedUser.id, userId].sort().join("_")}`;
      const chatName = `${chatUser?.name?.first} ${chatUser?.name?.last}`;

      // Clear any reply state
      setMsgReplyingTo(null);

      // Set active chat in Redux store
      dispatch(
        setActiveChatAndSync({
          type: "dm",
          id: dmId,
          name: chatName,
        })
      );

      // Join the conversation via socket
      socket?.emit("joinConversation", {
        conversationType: "dm",
        conversationId: dmId,
      });

      // Close sidebar on mobile
      if (!isDesktop) {
        setMsgSidebarOpen(false);
      }
    }
  }, [channelId, userId, chatType, dispatch, isDesktop, signedUser, users]);

  // Check if screen is desktop size (md breakpoint)
  useEffect(() => {
    const mediaQuery = window.matchMedia('(min-width: 768px)');
    setIsDesktop(mediaQuery.matches);

    const handleResize = (e: MediaQueryListEvent) => {
      setIsDesktop(e.matches);
    };

    mediaQuery.addEventListener('change', handleResize);
    return () => mediaQuery.removeEventListener('change', handleResize);
  }, []);

  const setContentRef = (element: HTMLDivElement | null) => {
    contentArea.current = element;
    if (element) {
      element.scrollTop = msgSidebarOpen ? 0 : 99999999;
    }
  };


  function handleReplyToMsg(e: React.MouseEvent, msg: Message): void {
    e.stopPropagation();
    setMsgReplyingTo(msg);
  }

  // Socket event listeners
  useEffect(() => {
    // Handle new messages
    // socket?.on("connect", () => {
    //   console.log('socket connected: floating', socket?.id);
    // });

    socket?.on("newMessage", (message) => {
      dispatch(addNewMessage(message));
    });

    // Handle messages history
    socket?.on("messages", (data) => {
      const { messages, pagination, conversationType, conversationId } = data;
      dispatch(
        setMessages({
          conversationType,
          conversationId,
          messages,
          pagination,
        })
      );
    });

    socket?.on("unreadMessages", (unreadMessages) => {
      if (
        unreadMessages?.dm?.length ||
        unreadMessages?.channel?.length ||
        unreadMessages?.group?.length
      ) {
        dispatch(syncNotificationsWithLocalStorage(unreadMessages));
      }
    });
    socket?.on("messagesSeen", (messagesSeen) => {
      dispatch(updateMessagesSeen(messagesSeen));
    });
    socket?.on("messagesDelivered", (messagesDelivered) => {
      dispatch(updateMessagesDelivered(messagesDelivered));
    });

    return () => {
      // Emit leaveChat event when navigating away
      if (socket?.connected) {
        socket.emit("leaveChat");
        dispatch(setActiveChat({ type: "reset" }));
      }
      socket?.off("messagesSeen");
      socket?.off("messagesDelivered");
      socket?.off("newMessage");
      socket?.off("messages");
      socket?.off("unreadMessages");
    };
  }, [socket]);


  return (
    <main style={{}}>
      {fullScreenImage && (
        <FullScreenImage
          src={fullScreenImage}
          alt="Full screen image"
          onClose={() => setFullScreenImage(null)}
        />
      )}
      <div style={{ position: 'relative', display: 'flex', height: '100%' }}>
        <MessagesSidebar
          msgSidebarOpen={msgSidebarOpen}
          setMsgSidebarOpen={setMsgSidebarOpen}
          setMsgReplyingTo={setMsgReplyingTo}
        />
        <div
          ref={setContentRef}
          style={{
            flexGrow: 1,
            display: 'flex',
            flexDirection: 'column',
            transform: isDesktop ? 'translateX(0)' : (msgSidebarOpen ? 'translateX(33.333333%)' : 'translateX(0)'),
            transitionProperty: 'transform',
            transitionDuration: '300ms',
            transitionTimingFunction: 'ease-in-out',
            minHeight: '92vh'
          }}
        >
          <MessagesHeader
            msgSidebarOpen={msgSidebarOpen}
            setMsgSidebarOpen={setMsgSidebarOpen}
            setAttachmentsSidebarOpen={setAttachmentsSidebarOpen}
          />
          <div style={{ position: 'relative', flexGrow: 1, overflow: 'hidden' }}>
            <MessagesBody
              attachmentsSidebarOpen={attachmentsSidebarOpen}
              handleReplyToMsg={handleReplyToMsg}
              setFullScreenImage={setFullScreenImage}
            />
            <AttachmentsSidebar
              isOpen={attachmentsSidebarOpen}
              setIsOpen={setAttachmentsSidebarOpen}
              floating={false}
            />
          </div>
          <MessagesFooter
            floating={false}
            msgReplyingTo={msgReplyingTo}
            setMsgReplyingTo={setMsgReplyingTo}
          />
        </div>
      </div>
    </main>
  );
}

export default Messages;
