import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAiChat } from "../context/AiChatContext";
import AiSidebar from "../partials/AiSidebar";
import { ArrowUp, Send, X } from "lucide-react";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import {
  oneLight,
  vscDarkPlus,
} from "react-syntax-highlighter/dist/esm/styles/prism";
import ReactMarkdown from "react-markdown";
import {
  AiChatContextType,
  ChatAttachment,
  Model,
} from "@rofodio/types/solaries";
import showToast from "@rofodio/utils/show-toast";

const MODELS: Model[] = [
  { id: "gpt-4o", name: "Solaris 4o" },
  { id: "chatgpt-4o-latest", name: "Solaris 4o Latest" },
  { id: "gpt-4o-mini", name: "Solaris 4o Mini" },
  // { id: "o1", name: "Solaris o1" },
  // { id: "o1-mini", name: "Solaris o1 Mini" },
  { id: "o3-mini", name: "Solaris Code" },
  // { id: "o1-preview", name: "Solaris Classic" },
  { id: "claude-3-7-sonnet-20250219", name: "Solaris Sonnet Plus" },
  // { id: "claude-3-5-haiku-20241022", name: "Solaris Haiku" },
  // { id: "claude-3-5-sonnet-20241022", name: "Solaris Sonnet New" },
  // { id: "claude-3-5-sonnet-20240620", name: "Solaris Sonnet Old" },
  { id: "claude-3-sonnet-20240229", name: "Solaris Sonnet" },
  { id: "claude-3-haiku-20240307", name: "Solaris Haiku Classic" },
];

const IMAGE_SUPPORTED_MODELS: string[] = [
  "gpt-4o",
  "chatgpt-4o-latest",
  "gpt-4o-mini",
  "o1",
];

const Solaris: React.FC = () => {
  const [isDarkMode, setIsDarkMode] = useState<boolean>(
    document.documentElement.classList.contains("dark")
  );

  // Update dark mode state when theme changes
  useEffect(() => {
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (
          mutation.type === "attributes" &&
          mutation.attributeName === "class"
        ) {
          setIsDarkMode(document.documentElement.classList.contains("dark"));
        }
      });
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => observer.disconnect();
  }, []);

  const { currentChat, sendMessage, createChat } =
    useAiChat() as AiChatContextType;
  const [input, setInput] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [streamingContent, setStreamingContent] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [selectedModel, setSelectedModel] = useState<string>("gpt-4o");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const scrollToBottom = (): void => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [currentChat?.messages, streamingContent]);

  // Auto-resize textarea
  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = "auto";
      const newHeight = Math.min(textarea.scrollHeight, window.innerHeight / 4);
      textarea.style.height = `${newHeight}px`;
    }
  }, [input]);

  interface FileEvent extends React.ChangeEvent<HTMLInputElement> {
    target: HTMLInputElement & {
      files: FileList | null;
    };
  }

  const handleFileSelect = (e: FileEvent): void => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        // 5MB limit
        alert("File size must be less than 5MB");
        return;
      }
      if (!file.type.startsWith("image/")) {
        alert("Please select an image file");
        return;
      }
      setSelectedFile(file);
      setInput((prev: string) => prev.trim());
    }
  };

  const removeSelectedFile = (): void => {
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>): void => {
    if (e.key === "Enter") {
      if (e.shiftKey) {
        // Allow new line with Shift+Enter
        return;
      }
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const handleSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    if (!input.trim() && !selectedFile) return;

    // Ensure there's at least a space character when sending only an image
    const messageContent = input.trim() || " ";

    setIsLoading(true);
    setStreamingContent("");
    setError(null);

    try {
      // Send message using the selected model

      await sendMessage(
        messageContent,
        selectedFile,
        (content: string) => {
          setStreamingContent(content);
        },
        selectedModel
      );
    } catch (error: any) {
      showToast("Error sending message", "error");
      setError(error.message);
      if (error.response?.status === 401) {
        navigate("/signin");
      }
    } finally {
      // Always clear input and selected file after sending a message
      // regardless of success or failure
      setInput("");
      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      if (textareaRef.current) {
        textareaRef.current.style.height = "auto";
      }
      setIsLoading(false);
    }
  };

  const renderAttachment = (attachment: ChatAttachment): React.ReactNode => {
    if (attachment.mimeType.startsWith("image/")) {
      return (
        <div className="mt-2">
          <img
            src={attachment.url}
            alt={attachment.originalName}
            className="max-w-sm rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200"
            style={{ maxHeight: "300px", objectFit: "contain" }}
          />
        </div>
      );
    }
    return (
      <div className="flex items-center space-x-2 text-sm mt-2 bg-gray-100 dark:bg-gray-700 p-2 rounded-lg">
        <ArrowUp className="w-4 h-4" />
        <span className="truncate">{attachment.originalName}</span>
      </div>
    );
  };

  // const hasContext = currentChat?.messages && currentChat.messages.length > 2;

  return (
    <main className="grow flex bg-gray-50 dark:bg-gray-900 h-full">
      <AiSidebar />
      <div className="flex-1 flex flex-col h-[93vh] ">
        <div className="flex-1 px-2 py-6 overflow-y-auto ">
          <div className="max-w-3xl mx-auto ">
            {(!currentChat || !currentChat.messages?.length) &&
              !isLoading &&
              !error && (
                <div className="flex flex-col items-center justify-center h-full text-center">
                  <div className="w-12 h-12 rounded-full flex items-center justify-center mb-4 overflow-hidden">
                    <img
                      src="/Solaris.png"
                      alt="Solaris"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <h2 className="text-xl font-semibold mb-2 text-gray-900 dark:text-white">
                    Hi, I'm Solaris, your AI Superhero!
                  </h2>
                  <p className="text-gray-600 dark:text-gray-400">
                    How can I help you today?
                  </p>
                </div>
              )}

            {currentChat?.messages?.map((message, index) => (
              <div
                key={index}
                className={`flex items-start space-x-2 mb-8 ${message.role === "user" ? "justify-end" : ""
                  }`}
              >
                {message.role === "assistant" && (
                  <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 overflow-hidden">
                    <img
                      src="/Solaris.png"
                      alt="Solaris"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                <div
                  className={`max-w-[70%] rounded-lg px-3 py-2  ${message.role === "user"
                      ? "bg-primary-600 text-white"
                      : "bg-white dark:bg-gray-800 shadow-sm dark:text-gray-200"
                    }`}
                >
                  {message.attachments &&
                    message.attachments.length > 0 &&
                    message.role === "user" ? (
                    <div className="mb-2">
                      {message.attachments.map((attachment, i) => (
                        <div key={i} className="mb-2 last:mb-0">
                          {attachment.mimeType?.startsWith("image/") ? (
                            <img
                              src={attachment.url}
                              alt={attachment.originalName}
                              className="max-w-full rounded-lg shadow-sm"
                              style={{
                                maxHeight: "300px",
                                objectFit: "contain",
                              }}
                            />
                          ) : (
                            <div className="flex items-center space-x-2 text-sm">
                              <ArrowUp className="w-4 h-4" />
                              <span>{attachment.originalName}</span>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : null}
                  {message.content ? (
                    <div className="prose dark:prose-invert max-w-none">
                      {message.content.split("```").map((block, index) => {
                        if (index % 2 === 0) {
                          // Regular text - use ReactMarkdown
                          return (
                            <ReactMarkdown
                              key={index}
                              className="mb-4"
                              components={{
                                h1: ({ ...props }: any) => (
                                  <h1
                                    className="text-2xl font-bold mt-6 mb-4"
                                    {...props}
                                  />
                                ),
                                h2: ({ ...props }: any) => (
                                  <h2
                                    className="text-xl font-bold mt-5 mb-3"
                                    {...props}
                                  />
                                ),
                                h3: ({ ...props }: any) => (
                                  <h3
                                    className="text-lg font-bold mt-4 mb-2"
                                    {...props}
                                  />
                                ),
                                h4: ({ ...props }: any) => (
                                  <h4
                                    className="text-base font-bold mt-3 mb-2"
                                    {...props}
                                  />
                                ),
                                p: ({ ...props }: any) => (
                                  <p
                                    className="mb-2 leading-relaxed"
                                    {...props}
                                  />
                                ),
                                ul: ({ ...props }: any) => (
                                  <ul
                                    className="list-disc pl-6 mb-4"
                                    {...props}
                                  />
                                ),
                                ol: ({ ...props }: any) => (
                                  <ol
                                    className="list-decimal pl-6 mb-4"
                                    {...props}
                                  />
                                ),
                                li: ({ ...props }: any) => (
                                  <li className="mb-1" {...props} />
                                ),
                                strong: ({ ...props }: any) => (
                                  <strong className="font-bold" {...props} />
                                ),
                                em: ({ ...props }: any) => (
                                  <em className="italic" {...props} />
                                ),
                                blockquote: ({ ...props }: any) => (
                                  <blockquote
                                    className="border-l-4 border-gray-300 dark:border-gray-600 pl-4 my-4 italic"
                                    {...props}
                                  />
                                ),
                                code: ({ inline, ...props }: any) =>
                                  inline ? (
                                    <code
                                      className="bg-gray-100 dark:bg-gray-700 px-1 py-0.5 rounded"
                                      {...props}
                                    />
                                  ) : (
                                    <code {...props} />
                                  ),
                              }}
                            >
                              {block}
                            </ReactMarkdown>
                          );
                        } else {
                          // Code block
                          const [language, ...code] = block.split("\n");
                          const codeContent = code.join("\n").trim();
                          return (
                            <div key={index} className="my-4">
                              <SyntaxHighlighter
                                language={language || "javascript"}
                                style={isDarkMode ? vscDarkPlus : oneLight}
                                customStyle={{
                                  borderRadius: "0.375rem",
                                  margin: 0,
                                }}
                              >
                                {codeContent}
                              </SyntaxHighlighter>
                            </div>
                          );
                        }
                      })}
                    </div>
                  ) : null}
                  {message.role === "assistant" && message.attachments
                    ? message.attachments.map((attachment, i) => (
                      <div key={i} className="mt-2">
                        {renderAttachment(attachment)}
                      </div>
                    ))
                    : null}
                  {message.reasoning_content ? (
                    <div className="mt-2 pt-2 border-t border-gray-200 dark:border-gray-700 text-sm text-gray-600 dark:text-gray-400">
                      {message.reasoning_content}
                    </div>
                  ) : null}
                </div>
              </div>
            ))}

            {/* Streaming response with fixed thinking message */}
            {isLoading && (
              <div className="flex items-start space-x-4 mb-8">
                <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 overflow-hidden">
                  <img
                    src="/Solaris.png"
                    alt="Solaris"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="max-w-[70%] w-full rounded-lg p-3 bg-white dark:bg-gray-800 shadow-sm">
                  <div className="font-medium text-gray-900 dark:text-white mb-2">
                    Let me think about that...
                  </div>
                  {streamingContent && (
                    <div className="prose dark:prose-invert max-w-none mt-4 border-t pt-4">
                      {streamingContent.split("```").map((block, index) => {
                        if (index % 2 === 0) {
                          return (
                            <ReactMarkdown
                              key={index}
                              className="mb-0"
                              components={{
                                h1: ({ ...props }: any) => (
                                  <h1
                                    className="text-2xl font-bold mt-6 mb-4"
                                    {...props}
                                  />
                                ),
                                h2: ({ ...props }: any) => (
                                  <h2
                                    className="text-xl font-bold mt-5 mb-3"
                                    {...props}
                                  />
                                ),
                                h3: ({ ...props }: any) => (
                                  <h3
                                    className="text-lg font-bold mt-4 mb-2"
                                    {...props}
                                  />
                                ),
                                h4: ({ ...props }: any) => (
                                  <h4
                                    className="text-base font-bold mt-3 mb-2"
                                    {...props}
                                  />
                                ),
                                p: ({ ...props }: any) => (
                                  <p
                                    className="mb-2 leading-relaxed"
                                    {...props}
                                  />
                                ),
                                ul: ({ ...props }: any) => (
                                  <ul
                                    className="list-disc pl-6 mb-4"
                                    {...props}
                                  />
                                ),
                                ol: ({ ...props }: any) => (
                                  <ol
                                    className="list-decimal pl-6 mb-4"
                                    {...props}
                                  />
                                ),
                                li: ({ ...props }: any) => (
                                  <li className="mb-1" {...props} />
                                ),
                                strong: ({ ...props }: any) => (
                                  <strong className="font-bold" {...props} />
                                ),
                                em: ({ ...props }: any) => (
                                  <em className="italic" {...props} />
                                ),
                                blockquote: ({ ...props }: any) => (
                                  <blockquote
                                    className="border-l-4 border-gray-300 dark:border-gray-600 pl-4 my-4 italic"
                                    {...props}
                                  />
                                ),
                                code: ({ inline, ...props }: any) =>
                                  inline ? (
                                    <code
                                      className="bg-gray-100 dark:bg-gray-700 px-1 py-0.5 rounded"
                                      {...props}
                                    />
                                  ) : (
                                    <code {...props} />
                                  ),
                              }}
                            >
                              {block}
                            </ReactMarkdown>
                          );
                        } else {
                          const [language, ...code] = block.split("\n");
                          const codeContent = code.join("\n").trim();
                          return (
                            <div key={index} className="my-4">
                              <SyntaxHighlighter
                                language={language || "javascript"}
                                style={isDarkMode ? vscDarkPlus : oneLight}
                                customStyle={{
                                  borderRadius: "0.375rem",
                                  margin: 0,
                                }}
                              >
                                {codeContent}
                              </SyntaxHighlighter>
                            </div>
                          );
                        }
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Error message */}
            {error && (
              <div className="flex items-start space-x-4 mb-8">
                <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0 text-red-600 text-sm font-semibold">
                  !
                </div>
                <div className="max-w-[70%] rounded-lg p-4 bg-red-50 text-red-600">
                  {error}
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        </div>

        <div className="border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
          <div className="max-w-3xl mx-auto px-4 py-4">
            <div className="relative">
              {selectedFile && (
                <div className="absolute bottom-[115%] left-0 right-0 py-4 bg-gray-100/60 dark:bg-gray-800/60 rounded-t-lg">
                  <div className="max-w-3xl mx-auto px-4">
                    <div className="group relative flex justify-center items-center w-20 h-20">
                      <img
                        src={URL.createObjectURL(selectedFile)}
                        alt={selectedFile.name}
                        className="w-full h-full object-cover rounded"
                      />
                      <span className="truncate max-w-[16rem] ml-20 invisible group-hover:visible absolute -bottom-8 left-1/2 -translate-x-1/2 px-2 py-1 bg-gray-800 text-white text-xs rounded whitespace-nowrap">
                        {selectedFile.name}
                      </span>
                      <button
                        onClick={removeSelectedFile}
                        className="absolute -top-2 -right-2 bg-gray-500 text-white rounded-full p-1"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              )}
              <form onSubmit={handleSubmit}>
                <div className="relative bg-gray-50 dark:bg-gray-700 rounded-lg mb-2">
                  <textarea
                    ref={textareaRef}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Type a message..."
                    className="w-full px-4 py-3 pr-24 bg-transparent border border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:border-primary-500 resize-none overflow-y-auto text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
                    style={{
                      minHeight: "48px",
                      maxHeight: `${window.innerHeight / 4}px`,
                    }}
                    disabled={isLoading}
                  />
                  <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center space-x-2">
                    {IMAGE_SUPPORTED_MODELS.includes(selectedModel) && (
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="p-2 text-gray-400 dark:text-gray-500 hover:text-primary-500 dark:hover:text-primary-400 relative"
                        disabled={isLoading}
                        title="Upload image"
                      >
                        <ArrowUp className="w-5 h-5" />
                        {selectedFile && (
                          <div className="absolute -top-1 -right-1 w-2 h-2 bg-primary-500 rounded-full" />
                        )}
                      </button>
                    )}
                    <button
                      type="submit"
                      disabled={isLoading || (!input.trim() && !selectedFile)}
                      className="p-2 text-gray-400 dark:text-gray-500 hover:text-primary-500 dark:hover:text-primary-400 disabled:opacity-50"
                    >
                      <Send className="w-5 h-5" />
                    </button>
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    className="hidden"
                    onChange={handleFileSelect}
                    accept="image/*,.pdf,.doc,.docx,.txt"
                    disabled={isLoading}
                  />
                </div>
                <div className="flex items-center justify-between mt-2">
                  <p className="text-xs text-gray-400 dark:text-gray-500">
                    Solaris-generated, for reference only
                  </p>
                  <select
                    value={selectedModel}
                    onChange={async (e) => {
                      const newModel = e.target.value;
                      setSelectedModel(newModel);
                      // Always create a new chat when model changes
                      try {
                        await createChat(newModel);
                      } catch (error: any) {
                        showToast("Error creating new chat. Please try again.", "error");
                        setError(error.message);
                      }
                    }}
                    className="text-sm border border-gray-200 dark:border-gray-600 rounded-lg px-2 py-1 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:border-primary-500"
                    disabled={isLoading}
                  >
                    {MODELS.map((model) => (
                      <option className='dark:bg-gray-800' key={model.id} value={model.id}>
                        {model.name}
                      </option>
                    ))}
                  </select>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};

export default Solaris;
