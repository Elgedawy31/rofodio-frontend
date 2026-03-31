import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import InboxSidebar from "../../partials/inbox/InboxSidebar";
import InboxHeader from "../../partials/inbox/InboxHeader";
import InboxBody from "../../partials/inbox/InboxBody";
import InboxFooter from "../../partials/inbox/InboxFooter";
import DetailsSidebar from "../../partials/inbox/DetailsSidebar";
import ScheduleModal from "../../partials/inbox/ScheduleModal";
import DeleteModal from "../../partials/inbox/DeleteModal";
import {
  getAllScheduledConversations,
  getContactScheduledSMS,
  permanentDeleteScheduledSMS,
} from "../../store/slices/smsSlice";
import { fetchContactById } from "@rofodio/store/contacts-slice";
import { AppDispatch, RootState } from "../../store/store";
import { 
  ConversationItem, 
  ScheduledConversation, 
  ScheduledSMS,
  SMS
} from "../../lib/Sms";
import showToast from "@rofodio/utils/show-toast";

type ConversationType = ConversationItem | ScheduledConversation | null;

type ScheduledSMSWithMetadata = SMS & {
  isScheduled: boolean;
  sendAt?: string;
  model?: string
};

function isScheduledConversation(chat: ConversationType): chat is ScheduledConversation {
    return !!chat && 'lastScheduledMessage' in chat;
}

function Scheduled() {
  const [msgSidebarOpen, setMsgSidebarOpen] = useState(false);
  const [detailsSidebarOpen, setDetailsSidebarOpen] = useState(false);
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [reschedule, setReschedule] = useState(false);
  const [selectedChat, setSelectedChat] = useState<ConversationType>(null);
  const [selectedMessages, setSelectedMessages] = useState<string[]>([]);
  const [showCancel, setShowCancel] = useState(false);
  const [selectedScheduleMessage, setSelectedScheduleMessage] = useState<ScheduledSMS | null>(null);

  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [isInitialLoading, setIsInitialLoading] = useState(false);
  const [currentSidebarPage, setCurrentSidebarPage] = useState(1);
  const [isLoadingSidebar, setIsLoadingSidebar] = useState(false);
  const [combinedMessages, setCombinedMessages] = useState<{
    data: ScheduledSMSWithMetadata[],
    count: number,
    total: number,
    currentPage: number,
    totalPages: number
  }>({ 
    data: [], 
    count: 0,
    total: 0,
    currentPage: 1,
    totalPages: 1
  });
  const dispatch = useDispatch<AppDispatch>();

  const { user: currentUser } = useSelector((state: RootState) => state.auth);
  const currentUserId = currentUser?.id

  const ConversationResponse = useSelector(
    (state: RootState) => state.sms.conversations
  );
  const conversations = ConversationResponse?.data || []
  const { scheduledMessages } = useSelector((state: RootState) => state.sms);
  const { selectedContact } = useSelector((state: RootState) => (state.contacts as { selectedContact: any }));

  useEffect(() => {
    dispatch(getAllScheduledConversations({ page: 1, limit: 10 }));
    // setCurrentSidebarPage(1);
    // setHasMoreSidebar(true);
  }, [dispatch]);

  useEffect(() => {
    if (isScheduledConversation(selectedChat)) {
      if (selectedChat.recipient.model === "Contact") {
        dispatch(fetchContactById(selectedChat?.recipient.id));
      }
      setIsInitialLoading(true);
    }
    
    const fetchBothTypes = async () => {
      if (isScheduledConversation(selectedChat) && selectedChat?.recipient) {
        setCurrentPage(1);
        setHasMore(true);

        try {
          // Fetch scheduled messages only
          const scheduledRes = await dispatch(
            getContactScheduledSMS({
              contactId: selectedChat.recipient?.id,
              contactId2: selectedChat.sender?.id,
              page: 1,
            })
          );

          // Normalize the message structures for new format
          const scheduledMessages = (scheduledRes.payload?.data || []).map(
            (msg: ScheduledSMS) => ({
              ...msg as unknown as SMS & {isScheduled: boolean, sendAt?: string},
              isScheduled: true,
              sender: {
                  _id: msg.sender.id,
                  name: `${msg.sender.name.first} ${msg.sender.name.last}`,
                  avatar: msg.sender.avatar,
                  email: msg.sender.email,
                  phone: msg.sender.phone,
              },
              recipients: msg.recipients?.map((r) => {
                if (r.model === "DirectNumber") {
                  return {
                    id: r.phoneNumber,
                    name: r.phoneNumber,
                    model: r.model,
                    phoneNumber: r.phoneNumber,
                    status: r.status,
                    isDeleted: false,
                    twilioMessageId: r.twilioMessageId,
                  };
                } else {
                  return {
                    id: r.id,
                    name: r.name,
                    avatar: r.avatar,
                    phoneNumber: r.phoneNumber,
                    model: r.model,
                    status: r.status,
                    isDeleted: false,
                    email: r?.email,
                    twilioMessageId: r.twilioMessageId,
                  };
                }
              }),
              createdAt: msg.sendAt, // Use sendAt as createdAt for sorting
            })
          );

          setCombinedMessages({
            data: scheduledMessages,
            count: ConversationResponse.count,
            total: ConversationResponse.total,
            currentPage: ConversationResponse.currentPage,
            totalPages:ConversationResponse.totalPages,
          });
        } catch (error) {
          showToast("Failed to fetch messages", "error");
        }
      }
    };

    if (isScheduledConversation(selectedChat)) {
      fetchBothTypes().finally(() => setIsInitialLoading(false));
    }
  }, [selectedChat, dispatch, isScheduleModalOpen === false]);

  useEffect(() => {
    const handleClearSelection = () => {
      setSelectedMessages([]);
      setShowCancel(false);
    };

    window.addEventListener("clearMessageSelection", handleClearSelection);
    return () =>
      window.removeEventListener("clearMessageSelection", handleClearSelection);
  }, []);

  const handleOpenScheduleModal = (reschedule: boolean) => {
    const messageId = selectedMessages[0]?.split("-")[0];
    const selectedMessage = messageId 
      ? scheduledMessages?.data?.find(msg => msg._id === messageId) || null
      : null;
    setIsScheduleModalOpen(true);
    setReschedule(reschedule);
    setSelectedScheduleMessage(selectedMessage);
  };

  const handleDelete = async () => {
    try {
      for (const messageId of selectedMessages) {
        const [msgId, recipientId] = messageId.split("-");
        await dispatch(
          permanentDeleteScheduledSMS({
            messageId: msgId,
            recipientId,
          })
        ).unwrap();
      }

      // Update local state first by removing deleted messages
      setCombinedMessages(prev => ({
        ...prev,
        data: prev.data.filter(msg => 
          !selectedMessages.some(id => {
            const [msgId] = id.split('-');
            return msg._id === msgId;
          })
        ),
        count: prev.count - selectedMessages.length,
        total: prev.total - selectedMessages.length
      }));

      // Refresh the conversations list and current contact's messages
      await Promise.all([
        dispatch(getAllScheduledConversations({ page: 1, limit: 10 })),
        isScheduledConversation(selectedChat) && selectedChat?.recipient &&
          dispatch(
            getContactScheduledSMS({
              contactId: selectedChat.recipient?.id,
              contactId2: selectedChat.sender?.id
            })
          ),
      ]);

      if (
        isScheduledConversation(selectedChat) && selectedChat?.recipient &&
        (!scheduledMessages?.data ||
          scheduledMessages.data.length <= selectedMessages.length)
      ) {
        setSelectedChat(null);
      }

      setSelectedMessages([]);
      setShowCancel(false);
      setIsDeleteModalOpen(false);
    } catch (error) {
      showToast("Failed to delete messages", "error");
    }
  };

  const handleLoadMore = async () => {
    if (!isLoadingMore && hasMore && isScheduledConversation(selectedChat) && selectedChat?.recipient) {
      setIsLoadingMore(true);
      const nextPage = currentPage + 1;

      try {
        const scheduledRes = await dispatch(
          getContactScheduledSMS({
            contactId: selectedChat.recipient?.id,
            contactId2: selectedChat.sender?.id,
            page: nextPage,
            append: true,
          })
        );

        // Normalize and sort the messages
        const normalizedMessages = (scheduledRes.payload?.data || []).map(
          (msg: ScheduledSMS) => ({
            ...msg as unknown as ScheduledSMSWithMetadata,
            isScheduled: true,
            sender: {
              id: {
                _id: msg.sender.id,
                name: `${msg.sender.name.first} ${msg.sender.name.last}`,
                avatar: msg.sender.avatar,
                email: msg.sender.email,
                phone: msg.sender.phone,
              },
            },
            recipient: msg.recipients?.map((r) => {
              if (r.model === "DirectNumber") {
                return {
                  model: r.model,
                  twilioMessageId: r.twilioMessageId,
                  status: r.status,
                  isDeleted: false,
                  _id: r.phoneNumber,
                  id: {
                    _id: r.phoneNumber,
                    phoneNumber: r.phoneNumber,
                    name: r.phoneNumber
                  }
                };
              } else {
                return {
                  model: r.model,
                  twilioMessageId: r.twilioMessageId,
                  status: r.status,
                  isDeleted: false,
                  _id: r.id,
                  id: {
                    _id: r.id,
                    phoneNumber: r.phoneNumber,
                    avatar: r.avatar,
                    email: r.email,
                    name: r.name
                  }
                };
              }
            }),
            createdAt: msg.sendAt, // Use sendAt as createdAt for sorting
          })
        )

        if (normalizedMessages.length < 10 || currentPage >= combinedMessages.totalPages) {
          setHasMore(false);
        }

        setCombinedMessages((prev) => {
          const allMessages = [...(prev.data || []), ...normalizedMessages];
          const uniqueMessages = allMessages.reduce((unique: ScheduledSMSWithMetadata[], message: ScheduledSMSWithMetadata) => {
            const exists = unique.find((m) => m._id === message._id);
            if (!exists) {
              unique.push(message);
            }
            return unique;
          }, []);

          return {
            ...prev,
            data: uniqueMessages,
            count: uniqueMessages.length,
            total: uniqueMessages.length,
            currentPage: nextPage,
          };
        });

        setCurrentPage(nextPage);
      } catch (error) {
        showToast("Failed to load more messages", "error");
      } finally {
        setIsLoadingMore(false);
      }
    }
  };

  const handleLoadMoreSidebar = async () => {
   if (!isLoadingSidebar && 
        ConversationResponse?.currentPage && 
        ConversationResponse?.totalPages &&
        ConversationResponse.currentPage < ConversationResponse.totalPages) {
      setIsLoadingSidebar(true);
      const nextPage = currentSidebarPage + 1;

      try {
         await dispatch(
          getAllScheduledConversations({
            page: nextPage,
            limit: 10,
            append: true
          })
        ).unwrap();
        setCurrentSidebarPage(nextPage);
      } catch (error) {
        showToast("Failed to load more conversations", "error");
      } finally {
        setIsLoadingSidebar(false);
      }
    }
  };

    // Filter messages for InboxHeader (ConversationItems only)
  const headerMessages = {
    ...combinedMessages,
    data: combinedMessages.data
      .filter((msg): msg is ScheduledSMSWithMetadata & {sender: {_id: string; name: string; phoneNumber: string; avatar?: string}} => 
        'sender' in msg && !!msg.sender && 'phoneNumber' in msg.sender
      )
      .map(msg => ({
        contactId: msg.sender._id,
        name: msg.sender.name,
        phoneNumber: msg.sender.phoneNumber,
        avatar: msg.sender.avatar || null,
        lastMessage: {
          body: msg.messageBody,
          status: 'delivered',
          sentAt: msg.createdAt,
          isSentByMe: true
        },
        id: msg._id,
        createdAt: msg.createdAt,
        updatedAt: msg.updatedAt,
        model: msg.model,
        messageCount: 1,
        lastActivity: msg.createdAt,
        isDeleted: false
      }))
  };
  
  return (
    <main className="px-4 sm:px-6 lg:px-8 py-8 w-full max-w-9xl mx-auto grow">
      <div className="relative flex space-x-2 ">
        {/* Inbox Sidebar */}
        <InboxSidebar
          msgSidebarOpen={msgSidebarOpen}
          setMsgSidebarOpen={setMsgSidebarOpen}
          selectedChat={selectedChat}
          setSelectedChat={setSelectedChat}
          conversations={conversations || []}
          onLoadMore={handleLoadMoreSidebar}
          isLoading={isLoadingSidebar}
          setDetailsSidebarOpen={setDetailsSidebarOpen}
          currentPage={ConversationResponse?.currentPage}
          totalPages={ConversationResponse?.totalPages}
        />

        {/* Main Content */}
        <div
          className={`grow bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 flex flex-col md:translate-x-0 transition-transform duration-300 ease-in-out ${msgSidebarOpen ? "translate-x-1/3" : "translate-x-0"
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
            messages={headerMessages}
            setIsDeleteModalOpen={setIsDeleteModalOpen}
            isForSchedulePage={true}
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
              messages={{ data: combinedMessages.data }}
              isForSchedulePage={true}
              onNearTop={handleLoadMore}
              isLoading={isInitialLoading || isLoadingMore}
            />
          </div>

          {/* Footer */}
          <InboxFooter selectedChat={selectedChat} 
          isForSchedulePage={true}
          />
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
            selectedChat && 'recipient' in selectedChat
            ? selectedChat.recipient?.id : "" }
        contactId2={selectedChat && 'sender' in selectedChat
            ? selectedChat.sender?.id : "" }
        selectedMessage={selectedScheduleMessage}
        isForSchedulePage={true}
      />
      <DeleteModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDelete}
      />
    </main>
  );
}

export default Scheduled;
