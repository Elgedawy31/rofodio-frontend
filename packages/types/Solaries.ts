export interface ChatMessage {
  content?: string;
  role?: string;
  attachments?: any[];
  reasoning_content?: string;
  [key: string]: any;
}

export interface AiChat {
  _id: string;
  createdAt: string | Date;
  messages: ChatMessage[];
  model?: string;
  [key: string]: any;
}

export interface AiChatContextType {
  chats: AiChat[];
  currentChat: AiChat | null;
  loading: boolean;
  error: string | null;
  createChat: (model?: string) => Promise<AiChat>;
  selectChat: (chatId: string) => Promise<AiChat>;
  sendMessage: (
    message: string,
    file?: File | null,
    onStream?: ((content: string) => void) | null,
    model?: string
  ) => Promise<any>;
  deleteChat: (chatId: string) => Promise<void>;
  loadChats: () => Promise<void>;
  setCurrentChat: React.Dispatch<React.SetStateAction<AiChat | null>>;
}

export interface GroupedChats {
  [date: string]: AiChat[];
}

export interface Model {
  id: string;
  name: string;
}

export interface ChatAttachment {
  url: string;
  originalName: string;
  mimeType: string;
  size?: string;
}

// export interface Chat {
//   _id: string;
//   messages: ChatMessage[];
//   model?: string;
// }

// export interface AiChatContextType {
//   chats: Chat[];
//   currentChat: Chat | null;
//   loading: boolean;
//   error: string | null;
//   createChat: (model?: string) => Promise<Chat>;
//   selectChat: (chatId: string) => Promise<Chat>;
//   sendMessage: (
//     message: string,
//     file?: File | null,
//     onStream?: ((content: string) => void) | null,
//     model?: string
//   ) => Promise<any>;
//   deleteChat: (chatId: string) => Promise<void>;
//   loadChats: () => Promise<void>;
//   setCurrentChat: React.Dispatch<React.SetStateAction<Chat | null>>;
// }

export interface MessageResponse {
  content: string;
  reasoning_content: string;
}
