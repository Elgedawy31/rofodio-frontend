import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useLocation } from "react-router-dom";

import InboxSidebar from "../../partials/inbox/InboxSidebar";
import InboxHeader from "../../partials/inbox/InboxHeader";
import InboxBody from "../../partials/inbox/InboxBody";
import InboxFooter from "../../partials/inbox/InboxFooter";
import DetailsSidebar from "../../partials/inbox/DetailsSidebar";
import ScheduleModal from "../../partials/inbox/ScheduleModal";
import DeleteModal from "../../partials/inbox/DeleteModal";
import {
  getAllConversations,
  getContactConversation,
  softDeleteSMS,
} from "../../store/slices/smsSlice";
import { fetchContactById } from "@rofodio/store/contacts-slice";
import { AppDispatch, RootState } from "../../store/store";
import { ConversationItem, ScheduledConversation } from "../../lib/Sms";
import showToast from "@rofodio/utils/show-toast";

type ConversationType = ConversationItem | ScheduledConversation | null;

export function isConversationItem(chat: ConversationType): chat is ConversationItem {
  return !!chat && typeof chat === 'object' && 'participants' in chat;
}

export function isScheduledConversation(chat: ConversationType): chat is ScheduledConversation {
  return !!chat && typeof chat === 'object' && 'lastScheduledMessage' in chat;
}

function Inbox() {
  const [msgSidebarOpen, setMsgSidebarOpen] = useState(false);
  const [detailsSidebarOpen, setDetailsSidebarOpen] = useState(false);
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [reschedule, setReschedule] = useState(false);
  const [selectedChat, setSelectedChat] = useState<ConversationType>(null);
  const [selectedMessages, setSelectedMessages] = useState<string[]>([]);
  const [showCancel, setShowCancel] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [isInitialLoading, setIsInitialLoading] = useState(false);
  const [currentSidebarPage, setCurrentSidebarPage] = useState(1);
  const [isLoadingSidebar, setIsLoadingSidebar] = useState(false);

  const dispatch = useDispatch<AppDispatch>();
  const location = useLocation();

  const { user: currentUser } = useSelector((state: RootState) => state.auth);
  const currentUserId = currentUser?.id

  const conversationsResponse = useSelector(
    (state: RootState) => state.sms.conversations
  );
  const conversations = conversationsResponse?.data || [];
  const conversation = useSelector((state: RootState) => state.sms.conversation);
  const { selectedContact } = useSelector((state: RootState) => state.contacts as { selectedContact: any });
  useEffect(() => {
    dispatch(getAllConversations({ page: 1, limit: 10, showDeleted: false }));
  }, [dispatch]);

  // Handle conversationId from query parameters
  useEffect(() => {
    const conversationId = location.state?.conversationId?.replace('direct', 'directnumber');


    if (conversationId && conversations.length > 0) {
      const targetConversation = conversations.find((conv: any) => {
        return conv.conversationId === conversationId;
      });
      if (targetConversation) {
        setSelectedChat(targetConversation);
      }
    }
  }, [location.state, conversations]);

  useEffect(() => {
    const otherParticipant = selectedChat && isConversationItem(selectedChat) && selectedChat.participants?.filter(p => p.contactId !== currentUserId);
    let contactToFetch;

    if (otherParticipant && otherParticipant.length === 1) {
      contactToFetch = otherParticipant[0]
      if (contactToFetch && contactToFetch.model === "Contact") {
        dispatch(fetchContactById(contactToFetch.contactId));
      }
    }

    if (isConversationItem(selectedChat)) {
      setIsInitialLoading(true);
      const directNumberParticipant = selectedChat.participants.find(p => p.model === "DirectNumber")
      let mainParticipant;
      let otherParticipant;

      if (directNumberParticipant) {
        mainParticipant = directNumberParticipant;
        otherParticipant = selectedChat.participants?.find(p => p.contactId !== directNumberParticipant.contactId);
      } else {
        const notCurrentUser = selectedChat.participants.find(p => p.contactId !== currentUserId)
        const otherUser = selectedChat.participants.find(p => p.contactId !== notCurrentUser?.contactId)
        mainParticipant = notCurrentUser;
        otherParticipant = otherUser;
      }

      dispatch(
        getContactConversation({
          contactId: mainParticipant?.contactId ?? "",
          page: 1,
          contactId2: otherParticipant?.contactId ?? ""
        })
      ).finally(() => setIsInitialLoading(false));
      setCurrentPage(1);
      setHasMore(true);
    }
  }, [selectedChat, dispatch]);

  useEffect(() => {
    const handleClearSelection = () => {
      setSelectedMessages([]);
      setShowCancel(false);
    };

    window.addEventListener("clearMessageSelection", handleClearSelection);
    return () =>
      window.removeEventListener("clearMessageSelection", handleClearSelection);
  }, []);

  // useEffect(() => {
  //   if (location.state?.selectedRecipientId && conversations) {
  //     // Change the find condition to match contactId directly since that's what we have in the data
  //     const recipientChat = conversations?.find(
  //       (conv) => "contactId" in conv && conv.contactId === location.state.selectedRecipientId
  //     );
  //     if (recipientChat) {
  //       setSelectedChat({
  //         ...recipientChat,
  //         contactId: location.state.selectedRecipientId,
  //       });
  //       dispatch(
  //         getContactConversation({
  //           contactId: location.state.selectedRecipientId,
  //         })
  //       );
  //     }
  //   }
  // }, [location.state, conversations]);

  const handleOpenScheduleModal = (reschedule: boolean) => {
    setIsScheduleModalOpen(true);
    setReschedule(reschedule);
  };

  const handleLoadMore = async () => {
    if (!isLoadingMore && hasMore && isConversationItem(selectedChat) && selectedChat?.participants[0]?.contactId) {
      setIsLoadingMore(true);
      const nextPage = currentPage + 1;
      const directNumberParticipant = selectedChat.participants.find(p => p.model === "DirectNumber")
      let mainParticipant;
      let otherParticipant;

      if (directNumberParticipant) {
        mainParticipant = directNumberParticipant;
        otherParticipant = selectedChat.participants?.find(p => p.contactId !== directNumberParticipant.contactId);
      } else {
        const notCurrentUser = selectedChat.participants.find(p => p.contactId !== currentUserId)
        const otherUser = selectedChat.participants.find(p => p.contactId !== notCurrentUser?.contactId)
        mainParticipant = notCurrentUser;
        otherParticipant = otherUser;
      }

      try {
        const response = await dispatch(
          getContactConversation({
            contactId: mainParticipant?.contactId ?? "",
            page: nextPage,
            append: true,
            contactId2: otherParticipant?.contactId ?? "",
          })
        ).unwrap();

        if (response.data.length < 10) {
          setHasMore(false);
        } else {
          setCurrentPage(nextPage);
        }
      } catch (error) {
        showToast("Failed to load more messages", "error");
      } finally {
        setIsLoadingMore(false);
      }
    }
  };

  const handleLoadMoreSidebar = async () => {
    if (!isLoadingSidebar &&
      conversationsResponse?.currentPage &&
      conversationsResponse?.totalPages &&
      conversationsResponse.currentPage < conversationsResponse.totalPages) {
      setIsLoadingSidebar(true);
      const nextPage = currentSidebarPage + 1;

      try {
        await dispatch(
          getAllConversations({
            page: nextPage,
            limit: 10,
            showDeleted: false,
            append: true,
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

  const onDeleteConfirm = async () => {
    try {
      await Promise.all(
        selectedMessages.map((messageId) => {
          const [smsId, recipientId] = messageId.split("-");
          const deleteParams = { smsId, recipientId };
          return dispatch(softDeleteSMS(deleteParams));
        })
      );

      // Refresh conversations list
      await dispatch(getAllConversations({ page: 1, limit: 10, showDeleted: false }));

      // Fetch contact conversation and potentially clear selectedChat
      if (selectedChat && isConversationItem(selectedChat) && selectedChat.participants) {
        const directNumberParticipant = selectedChat.participants.find(p => p.model === "DirectNumber")
        let mainParticipant;
        let otherParticipant;

        if (directNumberParticipant) {
          mainParticipant = directNumberParticipant;
          otherParticipant = selectedChat.participants?.find(p => p.contactId !== directNumberParticipant.contactId);
        } else {
          const notCurrentUser = selectedChat.participants.find(p => p.contactId !== currentUserId)
          const otherUser = selectedChat.participants.find(p => p.contactId !== notCurrentUser?.contactId)
          mainParticipant = notCurrentUser;
          otherParticipant = otherUser;
        }


        const response = await dispatch(
          getContactConversation({
            contactId: mainParticipant?.contactId ?? "",
            contactId2: otherParticipant?.contactId ?? ""
          })
        ).unwrap();

        if (!response.data || response.data.length === 0) {
          setSelectedChat(null);
        }
      }

      setSelectedMessages([]);
      setShowCancel(false);
      setIsDeleteModalOpen(false);
    } catch (error: any) {
      showToast("Failed to delete messages", "error");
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
          conversations={conversations}
          onLoadMore={handleLoadMoreSidebar}
          isLoading={isLoadingSidebar}
          setDetailsSidebarOpen={setDetailsSidebarOpen}
          currentPage={conversationsResponse?.currentPage}
          totalPages={conversationsResponse?.totalPages}
        />

        {/* Main Content */}
        <div
          className={`grow border bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 flex flex-col md:translate-x-0 transition-transform duration-300 ease-in-out ${msgSidebarOpen ? "translate-x-1/3" : "translate-x-0"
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
            messages={conversation}
            setIsDeleteModalOpen={setIsDeleteModalOpen}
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
              messages={conversation}
              isForDeletedPage={false}
              onNearTop={handleLoadMore}
              isLoading={isInitialLoading}
            />
          </div>

          {/* Footer */}
          <InboxFooter selectedChat={selectedChat}
            currentUserId={currentUserId} />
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
        onConfirm={onDeleteConfirm}
      />
    </main>
  );
}

export default Inbox;
