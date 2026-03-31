import axios from "axios";
import Cookies from "js-cookie";
import { getAuthHeaders } from "@rofodio/utils";
import { Chat, ChatAttachment, MessageResponse } from "../lib/Solaries";
import showToast from "@rofodio/utils/show-toast";

// Helper function to format file size
const formatFileSize = (bytes: number): string => {
  if (bytes < 1024) return bytes + " B";
  else if (bytes < 1048576) return (bytes / 1024).toFixed(2) + " KB";
  else if (bytes < 1073741824) return (bytes / 1048576).toFixed(2) + " MB";
  else return (bytes / 1073741824).toFixed(2) + " GB";
};

export const chatService = {
  async createChat(model?: string): Promise<Chat> {
    const response = await axios.post(
      `${import.meta.env.VITE_API_BASE_URL}/chat/chats`,
      { model },
      getAuthHeaders()
    );
    return response.data;
  },

  async getChats(): Promise<Chat[]> {
    const response = await axios.get(
      `${import.meta.env.VITE_API_BASE_URL}/chat/chats`,
      getAuthHeaders()
    );
    return response.data;
  },

  async getChat(chatId: string): Promise<Chat> {
    const response = await axios.get(
      `${import.meta.env.VITE_API_BASE_URL}/chat/chats/${chatId}`,
      getAuthHeaders()
    );
    return response.data;
  },

  // Upload photos to the server
  async uploadPhotos(files: File | File[]): Promise<ChatAttachment[]> {
    if (!files || (Array.isArray(files) && files.length === 0)) return [];

    const formData = new FormData();
    // Handle both single file and array of files
    const fileArray = Array.isArray(files) ? files : [files];

    // Append each file to the formData with the key 'photos' as required by the API
    fileArray.forEach((file) => {
      formData.append("photos", file);
    });

    try {
      const token = Cookies.get("token");
      const response = await axios.post<ChatAttachment[]>(
        `${import.meta.env.VITE_API_BASE_URL}/chat/uploads/photos`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      // The response should be an array of uploaded photo objects with URLs and sizes
      // If size is not provided, calculate it from the original file
      return response.data.map((photo) => ({
        ...photo,
        size:
          photo.size ||
          formatFileSize(
            fileArray.find((f) => f.name === photo.originalName)?.size || 0
          ),
        originalName:
          photo.originalName ||
          fileArray.find((f) => f.name === photo.originalName)?.name ||
          "unknown",
        mimeType:
          photo.mimeType ||
          fileArray.find((f) => f.name === photo.originalName)?.type ||
          "image/jpeg",
      }));
    } catch (error) {
      showToast( "Failed to upload photos","error");
      throw error;
    }
  },

  async sendMessage(
    chatId: string,
    message: string,
    file: File | File[] | null = null,
    onStream: ((content: string) => void) | null = null,
    model: string = "chatgpt-4o-latest"
  ): Promise<MessageResponse> {
    let attachments: ChatAttachment[] = [];

    // Step 1: Upload file if provided (as required by the API)
    if (file) {
      try {
        // Upload the file and get the array of uploaded photo objects
        attachments = await this.uploadPhotos(file);
      } catch (error: any) {
        showToast("Failed to upload file", "error");
        throw new Error("Failed to upload file: " + error.message);
      }
    }

    // Step 2: Send the message with the attachments array in the body
    const token = Cookies.get("token");
    const headers = {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json", // Using application/json as specified
    };

    // Prepare the request body with message and attachments
    const requestBody = {
      message,
      // Include attachments in the body only if there are any
      ...(attachments.length > 0 && { attachments }),
    };

    console.log("Sending message with body:", requestBody);

    const response = await fetch(
      `${
        import.meta.env.VITE_API_BASE_URL
      }/chat/chats/${chatId}/messages?model=${model}`,
      {
        method: "POST",
        headers,
        body: JSON.stringify(requestBody),
      }
    );

    const reader = response.body!.getReader();
    let content = "";
    let reasoning_content = "";

    const isDone = false;
    while (!isDone) {
      const { done, value } = await reader.read();
      if (done) break;

      // Convert the chunk to text
      const chunk = new TextDecoder().decode(value);
      const lines = chunk.split("\n");

      // Process each line
      for (const line of lines) {
        if (!line.trim()) continue;

        // Remove 'data: ' prefix
        const data = line.replace(/^data: /, "");

        try {
          const parsed = JSON.parse(data);

          if (parsed.error) {
            throw new Error(parsed.error);
          }

          if (parsed.content) {
            content = parsed.content;
            if (onStream) {
              onStream(content);
            }
          }

          if (parsed.reasoning_content) {
            reasoning_content = parsed.reasoning_content;
          }
        } catch (error) {
          // showToast("Error parsing SSE data", "error");
        }
      }
    }

    return { content, reasoning_content };
  },

  async deleteChat(chatId: string): Promise<any> {
    const response = await axios.delete(
      `${import.meta.env.VITE_API_BASE_URL}/chat/chats/${chatId}`,
      getAuthHeaders()
    );
    return response.data;
  },
};
