import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  ReactNode,
} from "react";
import { useNavigate } from "react-router-dom";
import { chatService } from "../services/AiChatService";
import { Chat, AiChatContextType } from "../lib/Solaries";
import showToast from "@rofodio/utils/show-toast";

// Create context with a default undefined value, but typed
const AiChatContext = createContext<AiChatContextType | undefined>(undefined);

interface AiChatProviderProps {
  children: ReactNode;
}

export const AiChatProvider = ({ children }: AiChatProviderProps) => {
  const [chats, setChats] = useState<Chat[]>([]);
  const [currentChat, setCurrentChat] = useState<Chat | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  // Memoize loadChats to prevent infinite loop
  const loadChats = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // Check if user is authenticated
      // if (!authService.isAuthenticated()) {
      //   navigate('/signin');
      //   return;
      // }

      const fetchedChats = await chatService.getChats();
      setChats(fetchedChats);
    } catch (error: any) {
      showToast("Failed to load chats", "error");
      setError(error.message);
      if (error.response?.status === 401) {
        navigate("/signin");
      }
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  // Load chats on mount
  useEffect(() => {
    loadChats();
  }, [loadChats]);

  // Create new chat
  const createChat = async (model?: string): Promise<Chat> => {
    try {
      const newChat = await chatService.createChat(model);
      setChats((prevChats:Chat[]) => [newChat, ...prevChats]);
      setCurrentChat(newChat);
      return newChat;
    } catch (error: any) {
      showToast("Failed to create chat", "error");
      if (error.response?.status === 401) {
        navigate("/signin");
      }
      throw error;
    }
  };

  // Select and load a specific chat
  const selectChat = async (chatId: string): Promise<Chat> => {
    try {
      const chat = await chatService.getChat(chatId);
      setCurrentChat(chat);
      return chat;
    } catch (error: any) {
      showToast("Failed to load chat", "error");
      if (error.response?.status === 401) {
        navigate("/signin");
      }
      throw error;
    }
  };

  // Send message in chat
  const sendMessage = async (
    message: string,
    file: File | null = null,
    onStream: ((content: string) => void) | null = null,
    model: string = "gpt-3.5-turbo"
  ): Promise<any> => {
    try {
      // Create a new chat if we don't have one
      let chat = currentChat;
      if (!chat) {
        chat = await createChat(model);
      }

      // Create a temporary local URL for immediate display in the UI
      let tempAttachment = null;
      if (file) {
        tempAttachment = {
          url: URL.createObjectURL(file),
          originalName: file.name,
          mimeType: file.type,
          size: `${(file.size / 1024).toFixed(2)} KB`,
        };
      }

      // Add user message with temporary attachment to UI immediately for better UX
      const updatedChatWithUserMessage = {
        ...chat,
        messages: [
          ...chat.messages,
          {
            role: "user",
            content: message,
            attachments: file ? [tempAttachment] : [],
          },
        ],
      };

      // Update UI with user message immediately
      // @ts-expect-error ignore for now 
      setCurrentChat(updatedChatWithUserMessage);

      // Send message in the chat
      const response = await chatService.sendMessage(
        chat._id,
        message,
        file,
        onStream,
        chat.model || model
      );

      // Update chat with assistant response
      const updatedChat = {
        ...updatedChatWithUserMessage,
        messages: [
          ...updatedChatWithUserMessage.messages,
          {
            role: "assistant",
            content: response.content,
            reasoning_content: response.reasoning_content,
          },
        ],
      };
      // @ts-expect-error ignore for now 
      setCurrentChat(updatedChat);

      // Update chat in the list
      // @ts-expect-error ignore for now 
      setChats((prevChats) => {
        const index = prevChats.findIndex(
          (chat) => chat._id === updatedChat._id
        );
        if (index === -1) return [updatedChat, ...prevChats];
        const updatedChats = [...prevChats];
        // @ts-expect-error ignore for now 
        updatedChats[index] = updatedChat;
        return updatedChats;
      });

      return response;
    } catch (error: any) {
      showToast("Failed to send message", "error");
      if (error.response?.status === 401) {
        navigate("/signin");
      }
      throw error;
    }
  };

  // Delete chat
  const deleteChat = async (chatId: string): Promise<void> => {
    try {
      await chatService.deleteChat(chatId);
      setChats((prevChats) => prevChats.filter((chat) => chat._id !== chatId));
      if (currentChat?._id === chatId) {
        setCurrentChat(null);
      }
    } catch (error: any) {
      showToast("Failed to delete chat", "error");
      if (error.response?.status === 401) {
        navigate("/signin");
      }
      throw error;
    }
  };

  const value = {
    chats,
    currentChat,
    loading,
    error,
    createChat,
    selectChat,
    sendMessage,
    deleteChat,
    loadChats,
    setCurrentChat,
  };

  return (
    <AiChatContext.Provider value={value}>{children}</AiChatContext.Provider>
  );
};

export const useAiChat = () => {
  const context = useContext(AiChatContext);
  if (!context) {
    throw new Error("useChat must be used within a ChatProvider");
  }
  return context;
};
