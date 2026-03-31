export interface Chat {
  _id: string;
  messages: ChatMessage[];
  model?: string;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  attachments?: ChatAttachment[];
  reasoning_content?: string;
}

export interface ChatAttachment {
  url: string;
  originalName: string;
  mimeType: string;
  size: string;
}

export interface MessageResponse {
  content: string;
  reasoning_content: string;
}

export interface AiChatContextType {
  chats: Chat[];
  currentChat: Chat | null;
  loading: boolean;
  error: string | null;
  createChat: (model?: string) => Promise<Chat>;
  selectChat: (chatId: string) => Promise<Chat>;
  sendMessage: (
    message: string,
    file?: File | null,
    onStream?: ((content: string) => void) | null,
    model?: string
  ) => Promise<any>;
  deleteChat: (chatId: string) => Promise<void>;
  loadChats: () => Promise<void>;
  setCurrentChat: React.Dispatch<React.SetStateAction<Chat | null>>;
}
