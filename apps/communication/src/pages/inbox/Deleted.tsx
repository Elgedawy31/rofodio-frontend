import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import InboxSidebar from "../../partials/inbox/InboxSidebar";
import InboxHeader from "../../partials/inbox/InboxHeader";
import InboxBody from "../../partials/inbox/InboxBody";
import InboxFooter from "../../partials/inbox/InboxFooter";
import DetailsSidebar from "../../partials/inbox/DetailsSidebar";
import ScheduleModal from "../../partials/inbox/ScheduleModal";
import DeleteModal from "../../partials/inbox/DeleteModal";
import RestoreModal from "../../partials/inbox/RestoreModal";
import {
  getAllConversations,
  getContactConversation,
  permanentDeleteSMS,
  restoreSMS,
  softDeleteSMS,
} from "../../store/slices/smsSlice";
import { fetchContactById } from "@rofodio/store/contacts-slice";
import { AppDispatch, RootState } from "../../store/store";
import { ConversationItem, ScheduledConversation, SMS, AllSMSRecipient, ScheduledSMS } from "../../lib/Sms";
import { isSMS, } from "./inboxTypes";
import showToast from "@rofodio/utils/show-toast";

export function isConversationItem(chat: ConversationType): chat is ConversationItem {
  return !!chat && typeof chat === 'object' && 'participants' in chat;
}

type ConversationType = ConversationItem | ScheduledConversation | null;

interface CombinedMessages<T = SMS | ConversationItem> {
  data: T[];
  count: number;
  total: number;
  currentPage?: number;
  totalPages?: number;
}

type ConversationMessages = CombinedMessages<ConversationItem>;
type SMSMessages = CombinedMessages<SMS | ScheduledSMS>;

function isScheduledConversation(chat: ConversationType): chat is ScheduledConversation {
  return !!chat && 'recipientId' in chat && typeof chat.recipientId === 'string';
}

function isAllSMSRecipient(recipient: any): recipient is AllSMSRecipient {
  return recipient && typeof recipient === 'object' && 'phoneNumber' in recipient;
}

function Deleted() {
  const [msgSidebarOpen, setMsgSidebarOpen] = useState(false);
  const [detailsSidebarOpen, setDetailsSidebarOpen] = useState(false);
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [reschedule, setReschedule] = useState(false);
  const [isRestoreModalOpen, setIsRestoreModalOpen] = useState(false);
  const [selectedChat, setSelectedChat] = useState<ConversationType>(null);
  const [selectedMessages, setSelectedMessages] = useState<string[]>([]);
  const [showCancel, setShowCancel] = useState(false);
  const [combinedMessages, setCombinedMessages] = useState<CombinedMessages>({
    data: [],
    count: 0,
    total: 0
  });

  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [currentSidebarPage, setCurrentSidebarPage] = useState(1);
  const [hasMoreSidebar, setHasMoreSidebar] = useState(true);
  const [isLoadingSidebar, setIsLoadingSidebar] = useState(false);

  const dispatch = useDispatch<AppDispatch>();
  const conversations = useSelector(
    (state: RootState) => state.sms.conversations
  );
  const { selectedContact } = useSelector((state: RootState) => (state.contacts as { selectedContact: any }));
  const { user: currentUser } = useSelector((state: RootState) => state.auth);
  const currentUserId = currentUser?.id

  useEffect(() => {
    dispatch(getAllConversations({ page: 1, limit: 10, showDeleted: true }));
    setCurrentSidebarPage(1);
    setHasMoreSidebar(true);
  }, [dispatch]);

  useEffect(() => {
    const handleClearSelection = () => {
      setSelectedMessages([]);
      setShowCancel(false);
    };

    window.addEventListener("clearMessageSelection", handleClearSelection);
    return () =>
      window.removeEventListener("clearMessageSelection", handleClearSelection);
  }, []);

  // Get conversation data from Redux
  const conversation = useSelector((state: RootState) => state.sms.conversation);

  // Watch for conversation updates and add new messages
  useEffect(() => {
    if (conversation?.data?.length && isConversationItem(selectedChat) && selectedChat?.participants) {
      const newMessages = conversation.data.filter(
        (msg: ConversationItem) => !combinedMessages.data.some((m: SMS | ConversationItem) =>
          '_id' in m && '_id' in msg && m._id === msg._id
        )
      );

      if (newMessages.length) {
        setCombinedMessages((prev) => ({
          ...prev,
          data: [...newMessages, ...prev.data],
          count: prev.count + newMessages.length,
          total: prev.total + newMessages.length,
        }));
      }
    }
  }, [conversation, isConversationItem(selectedChat) ? selectedChat?.participants : null]);

  useEffect(() => {
    const fetchBothConversations = async () => {
      const otherParticipant = selectedChat && isConversationItem(selectedChat) && selectedChat.participants?.filter(p => p.contactId !== currentUserId);

      let contactToFetch;

      if(otherParticipant && otherParticipant.length === 1) {
        contactToFetch = otherParticipant[0]
        if (contactToFetch && contactToFetch.model === "Contact") {
          dispatch(fetchContactById(contactToFetch.contactId));
        }
      }

      if (isConversationItem(selectedChat) && selectedChat?.participants) {
        setCurrentPage(1);
        setHasMore(true);
        const directNumberParticipant = selectedChat.participants.find(p=> p.model === "DirectNumber")
        let mainParticipant;
        let otherParticipant;

        if(directNumberParticipant){
          mainParticipant = directNumberParticipant;
          otherParticipant = selectedChat.participants?.find(p=> p.contactId !== directNumberParticipant.contactId);
        }else {
          const notCurrentUser = selectedChat.participants.find(p=> p.contactId !== currentUserId)
          const otherUser = selectedChat.participants.find(p=> p.contactId !== notCurrentUser?.contactId)
          mainParticipant = notCurrentUser;
          otherParticipant = otherUser;
        }
        // Fetch both deleted and non-deleted messages
        const [deletedRes, normalRes] = await Promise.all([
          dispatch(
            getContactConversation({
              contactId: mainParticipant?.contactId ?? "",
              contactId2: otherParticipant?.contactId ?? "",
              showDeleted: true,
              page: 1,
            })
          ),
          dispatch(
            getContactConversation({
              contactId: mainParticipant?.contactId ?? "",
              contactId2:  otherParticipant?.contactId ?? "",
              showDeleted: false,
              page: 1,
            })
          ),
        ]);

        // Combine and sort messages by date
        const deletedMessages = deletedRes.payload?.data || [];
        const normalMessages = normalRes.payload?.data || [];

        // const allMessages = [...deletedMessages, ...normalMessages].sort((a, b) =>
        const allMessages = [...deletedMessages, ...normalMessages].sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );

        const uniqueMessages = allMessages.reduce<(SMS | ConversationItem)[]>((unique, message) => {
          const exists = unique.find((m) => '_id' in m && '_id' in message && m._id === message._id);
          if (!exists) {
            unique.push(message);
          }
          return unique;
        }, []);

        setCombinedMessages({
          data: uniqueMessages,
          count: uniqueMessages.length,
          total: uniqueMessages.length,
          currentPage: 1,
          totalPages: Math.ceil(uniqueMessages.length / 10),
        });
      }
    };

    fetchBothConversations();
  }, [selectedChat, dispatch]);

  const handleOpenScheduleModal = (reschedule: boolean) => {
    setIsScheduleModalOpen(true);
    setReschedule(reschedule);
  };

  const handleLoadMore = async () => {
    if (!isLoadingMore && hasMore && isConversationItem(selectedChat) && selectedChat?.participants) {
      setIsLoadingMore(true);
      const nextPage = currentPage + 1;

      try {
        const directNumberParticipant = selectedChat.participants.find(p=> p.model === "DirectNumber")
        let mainParticipant;
        let otherParticipant;

        if(directNumberParticipant){
          mainParticipant = directNumberParticipant;
          otherParticipant = selectedChat.participants?.find(p=> p.contactId !== directNumberParticipant.contactId);
        }else {
          const notCurrentUser = selectedChat.participants.find(p=> p.contactId !== currentUserId)
          const otherUser = selectedChat.participants.find(p=> p.contactId !== notCurrentUser?.contactId)
          mainParticipant = notCurrentUser;
          otherParticipant = otherUser;
        }
        // Fetch both types of messages for the next page
        const [deletedRes, normalRes] = await Promise.all([
          dispatch(
            getContactConversation({
              contactId: mainParticipant?.contactId ?? "",
              contactId2:  otherParticipant?.contactId ?? "",
              showDeleted: true,
              page: nextPage,
            })
          ),
          dispatch(
            getContactConversation({
              contactId: mainParticipant?.contactId ?? "",
              contactId2:  otherParticipant?.contactId ?? "",
              showDeleted: false,
              page: nextPage,
            })
          ),
        ]);

        const newDeletedMessages = deletedRes.payload?.data || [];
        const newNormalMessages = normalRes.payload?.data || [];

        // Combine new messages with existing ones
        const newMessages = [...newDeletedMessages, ...newNormalMessages].sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );

        if (newMessages.length < 10) {
          setHasMore(false);
        }

        // Combine with existing messages and remove duplicates
        const allMessages = [...combinedMessages.data, ...newMessages];
        const uniqueMessages = allMessages.reduce<(SMS | ConversationItem)[]>((unique, message) => {
          const exists = unique.find((m) => '_id' in m && '_id' in message && m._id === message._id);
          if (!exists) {
            unique.push(message);
          }
          return unique;
        }, []);

        setCombinedMessages((prev) => ({
          ...prev,
          data: uniqueMessages,
          count: uniqueMessages.length,
          total: uniqueMessages.length,
          currentPage: nextPage,
        }));

        setCurrentPage(nextPage);
      } catch (error) {
        showToast("Error loading more messages", "error");
      } finally {
        setIsLoadingMore(false);
      }
    }
  };

  const handleLoadMoreSidebar = async () => {
    if (!isLoadingSidebar && hasMoreSidebar) {
      setIsLoadingSidebar(true);
      const nextPage = currentSidebarPage + 1;

      try {
        const response = await dispatch(
          getAllConversations({
            page: nextPage,
            limit: 10,
            showDeleted: true,
            append: true,
          })
        ).unwrap();

        if (response.data.length < 10) {
          setHasMoreSidebar(false);
        } else {
          setCurrentSidebarPage(nextPage);
        }
      } catch (error) {
        showToast("Error loading more conversations", "error");
      } finally {
        setIsLoadingSidebar(false);
      }
    }
  };

  const onConfirmDelete = async () => {
    try {
      // console.log({ selectedMessages, combinedMessages });
      // Check if the selected messages are for permanent deletion
      const permanentDeleteMessages = selectedMessages.filter(
        (messageId) => {
          const [msgId, recipientId] = messageId.split("-");
          const message = combinedMessages.data.find(
            (m): m is SMS => '_id' in m && m._id === msgId
          );
          if (!message) return false;
          // console.log({
          //   message,
          // });
          const currentRecipient = message.recipients.find((recipient) => {
            if (!isAllSMSRecipient(recipient)) return false;
            if (!selectedChat || !isConversationItem(selectedChat)) return false;
            return (
              (recipient.id && recipient.id === selectedChat.participants.find(p => p.contactId !== currentUserId)?.contactId) ||
              (!recipient.id && recipient.phoneNumber === selectedChat.participants.find(p => p.contactId !== currentUserId)?.contactId)
            );
          });

          return currentRecipient?.isDeleted;
        }
      );
      const softDeleteMessages = selectedMessages.filter(
        (messageId) => !permanentDeleteMessages.includes(messageId)
      );
      // console.log({ permanentDeleteMessages, softDeleteMessages });

      // Handle permanent deletions
      if (permanentDeleteMessages.length > 0) {
        await Promise.all(
          permanentDeleteMessages.map((messageId) => {
            const [messageId_, recipientId] = messageId.split("-");
            return dispatch(
              permanentDeleteSMS({ messageId: messageId_, recipientId })
            );
          })
        );
      }

      // Handle soft deletions
      if (softDeleteMessages.length > 0) {
        await Promise.all(
          softDeleteMessages.map((messageId) => {
            const [smsId, recipientId] = messageId.split("-");
            return dispatch(softDeleteSMS({ smsId, recipientId }));
          })
        );
      }

      // Refresh the messages after deletion
      if (selectedChat && isConversationItem(selectedChat) && selectedChat.participants) {
        const directNumberParticipant = selectedChat.participants.find(p=> p.model === "DirectNumber")
        let mainParticipant;
        let otherParticipant;

        if(directNumberParticipant){
          mainParticipant = directNumberParticipant;
          otherParticipant = selectedChat.participants?.find(p=> p.contactId !== directNumberParticipant.contactId);
        }else {
          const notCurrentUser = selectedChat.participants.find(p=> p.contactId !== currentUserId)
          const otherUser = selectedChat.participants.find(p=> p.contactId !== notCurrentUser?.contactId)
          mainParticipant = notCurrentUser;
          otherParticipant = otherUser;
        }
      
        const [deletedRes, normalRes] = await Promise.all([
          dispatch(
            getContactConversation({
              contactId: mainParticipant?.contactId ?? "",
              contactId2:  otherParticipant?.contactId ?? "",
              showDeleted: true,
              page: 1,
            })
          ),
          dispatch(
            getContactConversation({
              contactId: mainParticipant?.contactId ?? "",
              contactId2:  otherParticipant?.contactId ?? "",
               showDeleted: false,
              page: 1,
            })
          ),
        ]);

        const deletedMessages = deletedRes.payload?.data || [];
        const normalMessages = normalRes.payload?.data || [];
        const allMessages = [...deletedMessages, ...normalMessages];

        // If no messages remain, set selectedChat to null
        if (allMessages.length === 0) {
          setSelectedChat(null);
        } else {
          // Update combined messages as before
          const sortedMessages = allMessages.sort(
            (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );

          const uniqueMessages = sortedMessages.reduce<(SMS | ConversationItem)[]>(
            (unique, message) => {
              const exists = unique.find((m) => '_id' in m && '_id' in message && m._id === message._id);
              if (!exists) {
                unique.push(message);
              }
              return unique;
            },
            []
          );

          setCombinedMessages({
            data: uniqueMessages,
            count: uniqueMessages.length,
            total: uniqueMessages.length,
            currentPage: 1,
            totalPages: 1,
          });
        }
      }

      // Clear selection and close modal
      setSelectedMessages([]);
      setShowCancel(false);
      setIsDeleteModalOpen(false);
    } catch (error) {
      showToast("Error deleting messages", "error");
    }
  }

  const onConfirmRestore = async () => {
    try {
      const messagesToRestore = [...selectedMessages];

      // Restore all selected messages
      await Promise.all(
        messagesToRestore.map(async (messageId) => {
          const [smsId, recipientId] = messageId.split("-");
          dispatch(restoreSMS({ smsId, recipientId }));
        })
      );

      // Reset pagination state and refresh conversations
      // setCurrentSidebarPage(1);
      setHasMoreSidebar(true);
      await dispatch(getAllConversations({ page: 1, limit: 10, showDeleted: true }));

      // If we had a selected chat, refresh its messages
      if (isConversationItem(selectedChat) && selectedChat?.participants) {
        const directNumberParticipant = selectedChat.participants.find(p=> p.model === "DirectNumber")
        let mainParticipant;
        let otherParticipant;

        if(directNumberParticipant){
          mainParticipant = directNumberParticipant;
          otherParticipant = selectedChat.participants?.find(p=> p.contactId !== directNumberParticipant.contactId);
        }else {
          const notCurrentUser = selectedChat.participants.find(p=> p.contactId !== currentUserId)
          const otherUser = selectedChat.participants.find(p=> p.contactId !== notCurrentUser?.contactId)
          mainParticipant = notCurrentUser;
          otherParticipant = otherUser;
        }
      
        await Promise.all([
          dispatch(getContactConversation({
            contactId: mainParticipant?.contactId ?? "",
            contactId2:  otherParticipant?.contactId ?? "",
            showDeleted: true,
            page: 1
          })),
          dispatch(getContactConversation({
            contactId: mainParticipant?.contactId ?? "",
            contactId2:  otherParticipant?.contactId ?? "",
            showDeleted: false,
            page: 1
          }))
        ]);

        // Clear selection if conversation is no longer deleted
        const refreshedConversations = await dispatch(getAllConversations({
          page: 1,
          limit: 10,
          showDeleted: true
        })).unwrap();

        const stillDeleted = refreshedConversations.data.some(c =>
          'conversationId' in c && c.conversationId === selectedChat.conversationId
        );

        if (!stillDeleted) {
          setSelectedChat(null);
        } else {
          // Ensure pagination is reset if conversation remains
          // setCurrentSidebarPage(1);
          setHasMoreSidebar(true);
        }
      }

      // Clear selection if no deleted messages remain and update combined messages
      if (isConversationItem(selectedChat) && selectedChat?.participants) {
        const directNumberParticipant = selectedChat.participants.find(p=> p.model === "DirectNumber")
        let mainParticipant;
        let otherParticipant;

        if(directNumberParticipant){
          mainParticipant = directNumberParticipant;
          otherParticipant = selectedChat.participants?.find(p=> p.contactId !== directNumberParticipant.contactId);
        }else {
          const notCurrentUser = selectedChat.participants.find(p=> p.contactId !== currentUserId)
          const otherUser = selectedChat.participants.find(p=> p.contactId !== notCurrentUser?.contactId)
          mainParticipant = notCurrentUser;
          otherParticipant = otherUser;
        }
      
        const [deletedRes, normalRes] = await Promise.all([
          dispatch(getContactConversation({
            contactId: mainParticipant?.contactId ?? "",
            contactId2:  otherParticipant?.contactId ?? "",
            showDeleted: true,
            page: 1
          })),
          dispatch(getContactConversation({
            contactId: mainParticipant?.contactId ?? "",
            contactId2:  otherParticipant?.contactId ?? "",
            showDeleted: false,
            page: 1
          }))
        ]);

        const deletedMessages = deletedRes.payload?.data || [];
        const normalMessages = normalRes.payload?.data || [];
        const allMessages = [...deletedMessages, ...normalMessages];

        // Update combined messages
        const sortedMessages = allMessages.sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );

        const uniqueMessages = sortedMessages.reduce<(SMS | ConversationItem)[]>(
          (unique, message) => {
            const exists = unique.find((m) => '_id' in m && '_id' in message && m._id === message._id);
            if (!exists) {
              unique.push(message);
            }
            return unique;
          },
          []
        );

        setCombinedMessages({
          data: uniqueMessages,
          count: uniqueMessages.length,
          total: uniqueMessages.length,
          currentPage: 1,
          totalPages: 1,
        });

        if (deletedMessages.length === 0) {
          setSelectedChat(null);
        }
      }

      setSelectedMessages([]);
      setShowCancel(false);
      setIsRestoreModalOpen(false);
    } catch (error) {
      showToast("Error restoring messages", "error");
    }
  }

  return (
    <main className="px-4 sm:px-6 lg:px-8 py-8 w-full max-w-9xl mx-auto grow">
      <div className="relative flex space-x-2 ">
        {/* Inbox Sidebar */}
        <InboxSidebar
          msgSidebarOpen={msgSidebarOpen}
          setMsgSidebarOpen={setMsgSidebarOpen}
          selectedChat={selectedChat}
          setSelectedChat={setSelectedChat}
          conversations={conversations?.data ? [...conversations.data] : []}
          onLoadMore={handleLoadMoreSidebar}
          isLoading={isLoadingSidebar}
          setDetailsSidebarOpen={setDetailsSidebarOpen}
          currentPage={conversations?.currentPage}
          totalPages={conversations?.totalPages}
        />

        {/* Main Content */}
        <div
          className={`grow flex flex-col bg-white dark:bg-gray-800 border dark:border-gray-700 border-gray-200 md:translate-x-0 transition-transform duration-300 ease-in-out ${msgSidebarOpen ? "translate-x-1/3" : "translate-x-0"
            }`}
        >
          {/* Header */}
          <InboxHeader
            msgSidebarOpen={msgSidebarOpen}
            setMsgSidebarOpen={setMsgSidebarOpen}
            selectedChat={selectedChat}
            setDetailsSidebarOpen={setDetailsSidebarOpen}
            selectedMessages={selectedMessages}
            setSelectedMessages={setSelectedMessages}
            showCancel={showCancel}
            setShowCancel={setShowCancel}
            messages={combinedMessages}
            isForDeletedPage={true}
            setIsDeleteModalOpen={setIsDeleteModalOpen}
            setIsRestoreModalOpen={setIsRestoreModalOpen}
            handleOpenScheduleModal={handleOpenScheduleModal}
            currentuserId={currentUserId}
          />

          {/* Messages Body */}
          <div className="relative flex-grow overflow-hidden">
            <InboxBody
              detailsSidebarOpen={detailsSidebarOpen}
              selectedChat={selectedChat}
              selectedMessages={selectedMessages}
              setSelectedMessages={setSelectedMessages}
              showCancel={showCancel}
              messages={{
                data: combinedMessages.data.filter((msg): msg is SMS =>
                  isSMS(msg as SMS | ScheduledSMS)
                ),
                //   count: combinedMessages.count,
                //   total: combinedMessages.total
              }}
              isForDeletedPage={true}
              onNearTop={handleLoadMore}
            //   isLoadingMore={isLoadingMore}
            />
          </div>

          {/* Footer */}
          <InboxFooter selectedChat={selectedChat} />
        </div>
        {detailsSidebarOpen && (
          <>
            <div className="fixed inset-0 bg-black/50 z-20 lg:hidden" onClick={() => setDetailsSidebarOpen(false)} />
            <div className="fixed right-0 top-0 z-30 lg:static lg:z-auto">
              <DetailsSidebar
                isOpen={detailsSidebarOpen}
                onClose={() => setDetailsSidebarOpen(false)}
                selectedContact={selectedContact}
              />
            </div>
          </>
        )}
      </div>
      <ScheduleModal
        isOpen={isScheduleModalOpen}
        onClose={() => setIsScheduleModalOpen(false)}
        reschedule={reschedule}
        contactId={
         selectedChat ?
          isConversationItem(selectedChat) &&
            selectedChat.participants?.find(p => p.contactId !== currentUserId)?.contactId || ""
          : ""
        }
        contactId2={selectedChat ?
          isConversationItem(selectedChat) &&
            selectedChat.participants?.find(p => p.contactId === currentUserId)?.contactId || ""
          : ""
        }
      />
      <DeleteModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={onConfirmDelete}
      />

      <RestoreModal
        isOpen={isRestoreModalOpen}
        onClose={() => setIsRestoreModalOpen(false)}
        onConfirm={onConfirmRestore}
      />
    </main>
  );
}

export default Deleted;