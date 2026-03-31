import { ConversationItem, ConversationResponse, SMS } from "../../lib/Sms";
import { RootState } from "../../store/store";

export interface CombinedMessagesState {
  data: SMS[];
  count: number;
  total: number;
  currentPage: number;
  totalPages: number;
}

export type DeletedPageState = {
  msgSidebarOpen: boolean;
  detailsSidebarOpen: boolean;
  isScheduleModalOpen: boolean;
  isDeleteModalOpen: boolean;
  reschedule: boolean;
  isRestoreModalOpen: boolean;
  selectedChat: ConversationItem | null;
  selectedMessages: string[];
  showCancel: boolean;
  combinedMessages: CombinedMessagesState;
  currentPage: number;
  hasMore: boolean;
  isLoadingMore: boolean;
  currentSidebarPage: number;
  hasMoreSidebar: boolean;
  isLoadingSidebar: boolean;
};

export type DeletedPageSelectors = {
  conversations: (state: RootState) => ConversationItem[];
  selectedContact: (state: RootState) => any; // Replace with actual contact type
  conversation: (state: RootState) => ConversationResponse;
};
