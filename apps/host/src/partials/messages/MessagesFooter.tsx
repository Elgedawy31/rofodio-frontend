import React, { useState, useEffect, useRef, useCallback } from "react";
import { useSelector } from "react-redux";
import {
    Paperclip,
    X,
    ImagePlay,
    Laugh,
    Mic,
    Send,
    EllipsisVertical,
    MessageCircleDashed,
} from "lucide-react";
import { Grid } from "@giphy/react-components";
import { GiphyFetch } from "@giphy/js-fetch-api";
// @ts-expect-error for now
import { IGif } from "@giphy/js-types";
import EmojiPicker, { Theme } from "emoji-picker-react";
import socket from "@rofodio/utils/socket-service";
import { uploadFiles, getFileIcon } from "@rofodio/utils/utils";
import { useThemeProvider } from "../../context/ThemeContext"
import showToast from "@rofodio/utils/show-toast";
import OpenAI from "openai";
import {
    setActiveChatAndSync,
    fetchChannelById,
    fetchGroupById,
} from "@rofodio/store/chats-slice";
import { useDispatch } from "react-redux";
import { AppDispatch, RootState } from "../../store/Store";
import { ChatTypes, Message, MessageData } from "@rofodio/types/messages";

interface KeyboardEvent extends React.KeyboardEvent<HTMLTextAreaElement> {
    key: string;
    shiftKey: boolean;
}

interface TextareaChangeEvent extends React.ChangeEvent<HTMLTextAreaElement> {
    target: HTMLTextAreaElement;
}

const openai = new OpenAI({
    apiKey: import.meta.env.VITE_API_OPENAI_API_KEY,
    dangerouslyAllowBrowser: true,
});
const gf = new GiphyFetch(import.meta.env.VITE_API_GIPHY_API_KEY);

interface MessagesFooterProps {
    floating?: boolean;
    msgReplyingTo: Message | null;
    setMsgReplyingTo: React.Dispatch<React.SetStateAction<Message | null>>;
    MaxmizedId?: string;
    MaxmizedType?: ChatTypes | "";
    MaxmizedName?: string;
}

function MessagesFooter({
    floating,
    msgReplyingTo,
    setMsgReplyingTo,
    MaxmizedId = "",
    MaxmizedType = "",
    MaxmizedName = "",
}: MessagesFooterProps) {
    const { currentTheme } = useThemeProvider();
    const dispatch = useDispatch<AppDispatch>();

    const [messageInput, setMessageInput] = useState("");
    const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
    const [showPicker, setShowPicker] = useState(false);
    const [pickerType, setPickerType] = useState("gif"); // "gif" or "emoji"
    const [searchQuery, setSearchQuery] = useState("");
    const [isSpecialMessage, setIsSpecialMessage] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const { activeChat, messages } = useSelector(
        (state: RootState) => state.chats
    );
    const { user } = useSelector((state: RootState) => state.auth);
    const activeChatMessages =
        activeChat.type && activeChat.id
            ? messages[activeChat.type][activeChat.id]
            : null;

    const isSending = activeChatMessages?.sending;

    const [isRecording, setIsRecording] = useState(false);
    const [audioChunks, setAudioChunks] = useState<BlobPart[]>([]);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);

    const [isfloatingActionMenuOpen, setIsfloatingActionMenuOpen] =
        useState(false);

    const [showMembersTags, setShowMembersTags] = useState(false);
    const [mentions, setMentions] = useState<string[]>([]);
    const [filteredMembersTagsQuery, setFilteredMembersTagsQuery] =
        useState<string>("");

    const handleAttachmentClick = () => {
        if (!fileInputRef?.current) return;
        fileInputRef.current.click();
        setShowPicker(false);
        setIsfloatingActionMenuOpen(false);
    };

    const handleFileChange = (
        event: React.ChangeEvent<HTMLInputElement>
    ): void => {
        const files = Array.from(event.target.files || []);
        setSelectedFiles((prevFiles: File[]) => [...prevFiles, ...files]);
    };

    const removeFile = (index: number) => {
        setSelectedFiles((prevFiles) => prevFiles.filter((_, i) => i !== index));
    };

    const uploadFile = async (): Promise<string[] | null> => {
        if (selectedFiles.length > 0) {
            try {
                const uploadResults = await Promise.all(
                    Array.from(selectedFiles)?.map((file) => uploadFiles([file]))
                );
                const uploadedFileNames = uploadResults.map(
                    (innerArray) => innerArray[0]?.name
                );

                return uploadedFileNames;
            } catch (error) {
                showToast("Error uploading file", "error");
                return null;
            }
        }
        return [];
    };

    const handleSubmit = async (e: React.FormEvent): Promise<void> => {
        e.preventDefault();
        setShowPicker(false);
        setIsfloatingActionMenuOpen(false);
        setPickerType("");
        if (
            (!messageInput.trim() && selectedFiles.length === 0) ||
            isSending ||
            !activeChat.type ||
            !activeChat.id
        ) {
            return;
        }
        let avatarFileNames: string[] | null = [];
        if (selectedFiles.length) {
            avatarFileNames = await uploadFile();
        }

        const messageData: MessageData = {
            content: messageInput || " ",
            attachments: avatarFileNames || [],
            special: isSpecialMessage,
            ...(msgReplyingTo && { replyTo: msgReplyingTo }),
            mentions,
            channelId: "",
            groupId: "",
            receiverId: "",
        };

        if (activeChat.type === "channel") {
            messageData.channelId = activeChat.id;
        }

        if (activeChat.type === "group") {
            messageData.groupId = activeChat.id;
        }

        if (activeChat.type == "dm") {
            if (activeChat.id == user?.id) {
                messageData.receiverId = user?.id;
            } else {
                const [, userId1, userId2] = activeChat.id.split("_");
                messageData.receiverId = userId1 === user?.id ? userId2 : userId1;
            }
        }

        socket?.emit("sendMessage", messageData);
        if (messageData?.attachments?.length) {
            if (activeChat.type === "channel") {
                dispatch(fetchChannelById(activeChat.id));
            } else {
                dispatch(fetchGroupById(activeChat.id));
            }
        }
        setShowPicker(false);
        setPickerType("");
        setMessageInput("");
        setMentions([]);
        setSelectedFiles([]);
        setIsSpecialMessage(false);
        setMsgReplyingTo(null);

        // Reset textarea height after sending
        if (textareaRef.current) {
            textareaRef.current.style.height = "40px";
        }
    };

    const handleKeyDown = (e: KeyboardEvent): void => {
        if (e.key === "Enter") {
            if (e.shiftKey) {
                // Allow the new line to be added (default behavior)
                const textarea = textareaRef.current;
                if (textarea) {
                    // Delay the height adjustment slightly to account for the new line
                    setTimeout(() => {
                        textarea.style.height = "40px";
                        textarea.style.height = `${Math.min(textarea.scrollHeight, 150)}px`;
                    }, 0);
                }
            } else {
                // Send message on Enter alone
                e.preventDefault();
                handleSubmit(e);
            }
        }
    };

    const handleTextareaInput = (e: TextareaChangeEvent): void => {
        const textarea = e.target;
        setMessageInput(textarea.value);

        if (activeChat?.type !== "dm" && e.target.value.endsWith("@")) {
            setShowMembersTags(true);
        }

        if (activeChat?.type !== "dm" && !e.target.value.includes("@")) {
            setShowMembersTags(false);
            setFilteredMembersTagsQuery("");
        }

        if (activeChat?.type !== "dm" && e.target.value.includes("@")) {
            setFilteredMembersTagsQuery(e.target.value.split("@")[1]);
        }

        // Adjust height based on content
        textarea.style.height = "40px";
        const newHeight = Math.min(textarea.scrollHeight, 150);
        textarea.style.height = `${newHeight}px`;
    };

    const fetchGifs = useCallback(
        (offset: any) => {
            if (searchQuery.trim()) {
                return gf.search(searchQuery, {
                    offset,
                    limit: 10,
                    sort: "relevant",
                    lang: "en",
                });
            } else {
                return gf.trending({ offset, limit: 10 });
            }
        },
        [searchQuery]
    );

    const handleGifSelect = async (
        gif: IGif,
        e: React.SyntheticEvent<HTMLElement, Event>
    ) => {
        e.preventDefault();
        const gifId = gif.id;
        const messageData: MessageData = {
            content: `https://giphy.com/gifs/${gifId}`,
            attachments: [],
            mentions,
            special: isSpecialMessage,
            ...(msgReplyingTo && { replyTo: msgReplyingTo }),
            channelId: "",
            groupId: "",
            receiverId: "",
        };
        if (!activeChat.id) return;
        if (activeChat.type === "channel") {
            messageData.channelId = activeChat.id;
        } else if (activeChat.type === "group") {
            messageData.groupId = activeChat.id;
        } else if (activeChat.type === "dm") {
            const [, userId1, userId2] = activeChat.id.split("_");
            messageData.receiverId = userId1 === user?.id ? userId2 : userId1;
        }

        socket?.emit("sendMessage", messageData);
        setIsSpecialMessage(false);
        setMsgReplyingTo(null);
        setShowPicker(false);
        setIsfloatingActionMenuOpen(false);
        setPickerType("");
    };

    const handleEmojiClick = (emojiObject: any) => {
        setMessageInput((prevInput) => prevInput + emojiObject.emoji);
        setShowPicker(false);
        setPickerType("");
    };

    const togglePicker = (type: "gif" | "emoji") => {
        if (showPicker && pickerType === type) {
            setShowPicker(false);
        } else {
            setShowPicker(true);
            setPickerType(type);
        }
    };

    function toggleEmojiReaction() {
        if (pickerType === "emojiReaction") {
            setPickerType("");
        } else {
            setPickerType("emojiReaction");
            setShowPicker(false);
        }
    }

    const startRecording = async () => {
        if (!mediaRecorderRef.current) return;
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            mediaRecorderRef.current = new MediaRecorder(stream);
            mediaRecorderRef.current.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    setAudioChunks((chunks) => [...chunks, event.data]);
                }
            };
            mediaRecorderRef.current.start();
            setIsRecording(true);
        } catch (error) {
            showToast("Error accessing microphone", "error");
        }
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current && isRecording) {
            mediaRecorderRef.current.stop();
            setIsRecording(false);
            mediaRecorderRef.current.stream
                .getTracks()
                .forEach((track) => track.stop());
        }
    };

    interface AudioTranscriptionResponse {
        text: string;
    }

    const transcribeAudio = async (audioBlob: Blob): Promise<void> => {
        try {
            const formData: FormData = new FormData();
            formData.append("file", audioBlob, "audio.webm");
            formData.append("model", "whisper-1");

            const response: AudioTranscriptionResponse =
                await openai.audio.transcriptions.create({
                    file: formData.get("file") as File,
                    model: "whisper-1",
                });

            setMessageInput((prevInput: string) => prevInput + " " + response.text);
        } catch (error) {
            showToast("Error transcribing audio", "error")
        }
    };

    useEffect(() => {
        if (audioChunks.length > 0 && !isRecording) {
            const audioBlob = new Blob(audioChunks, { type: "audio/webm" });
            transcribeAudio(audioBlob);
            setAudioChunks([]);
        }
    }, [isRecording, audioChunks]);

    const handleMicClick = () => {
        if (isRecording) {
            stopRecording();
        } else {
            startRecording();
        }
    };

    const toggleSpecialMessage = () => {
        setIsSpecialMessage((prev) => !prev);
    };

    function toggleFloatingActionMenu() {
        setIsfloatingActionMenuOpen((prev) => !prev);
    }

    interface ClipboardItems {
        type: string;
        getAsFile(): File | null;
    }

    interface PasteEvent extends React.ClipboardEvent<HTMLTextAreaElement> {
        clipboardData: DataTransfer;
    }

    const handlePaste = async (e: PasteEvent): Promise<void> => {
        const items = e.clipboardData?.items;
        const imageItems = Array.from(items).filter(
            (item: ClipboardItems) => item.type.indexOf("image") !== -1
        );

        if (imageItems.length > 0) {
            e.preventDefault();
            // Convert clipboard items to files
            const files = imageItems
                .map((item: ClipboardItems) => {
                    const blob = item.getAsFile();
                    if (!blob) return null;
                    // Create a File object with a meaningful name
                    return new File([blob], `pasted-image-${Date.now()}.png`, {
                        type: "image/png",
                    });
                })
                .filter((file): file is File => file !== null);

            setSelectedFiles((prevFiles: File[]) => [...prevFiles, ...files]);
        }
    };

    interface Member {
        id: string;
        name: string;
        avatar?: string;
    }

    function handleMemberTagClick(member: Member): void {
        // Insert @mention in message
        const mention: string = `${member.name.split(" ")[0]} ${member.name.split(" ")[1]
            }`;
        setMentions((prev: string[]) => [...prev, member.id]);
        setMessageInput((prev: string) => prev.split("@")[0] + "@" + mention + " ");
        setShowMembersTags(false);
        const textarea: HTMLTextAreaElement | null = textareaRef.current;
        // Focus back on textarea
        setTimeout(() => {
            textarea?.focus();
        }, 0);
    }



    if (activeChat.id) {
        return (
            <div className="sticky  bottom-0 bg-white dark:bg-gray-900">
                {/* Reply Preview */}
                {msgReplyingTo ? (
                    <div
                        className={`absolute ${floating ? "top-[-104%] " : "top-[-95%] "
                            } w-full left-0 bg-gray-200 dark:bg-gray-800/60 flex items-center`}
                    >
                        <div className="w-1 self-stretch bg-primary-400 dark:bg-primary-600"></div>
                        <div className="flex-1 flex items-start justify-between p-3">
                            <div className="flex items-start gap-2">
                                <div className="relative">
                                    {msgReplyingTo.senderId?.avatar ? (
                                        <img
                                            src={msgReplyingTo.senderId.avatar}
                                            className="w-8 h-8 rounded-full border-2 border-white shadow-md"
                                            alt="avatar"
                                        />
                                    ) : (
                                        <div className="w-8 h-8 capitalize rounded-full border-2 border-white shadow-md flex items-center justify-center bg-primary-500 text-white text-sm">
                                            {msgReplyingTo.senderId?.name?.first[0]}
                                            {msgReplyingTo.senderId?.name?.last[0]}
                                        </div>
                                    )}
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-sm font-bold text-primary-600 dark:text-primary-400 capitalize">
                                        {msgReplyingTo.senderId?.name?.first}{" "}
                                        {msgReplyingTo.senderId?.name?.last}
                                    </span>
                                    <span className="text-sm text-gray-600 dark:text-gray-300 line-clamp-1">
                                        {msgReplyingTo.content}
                                    </span>
                                </div>
                            </div>
                            <button
                                onClick={() => setMsgReplyingTo(null)}
                                className="text-gray-400 hover:text-gray-600 dark:text-gray-400 dark:hover:text-gray-300 p-1"
                            >
                                <X size={16} />
                            </button>
                        </div>
                    </div>
                ) : null}



                {selectedFiles.length > 0 ? (
                    <div className="absolute bottom-full w-full flex flex-wrap gap-2 py-4 px-8 bg-gray-100/60 dark:bg-gray-800/60 border-t dark:border-gray-700 border-gray-200">
                        {selectedFiles.map((file, index) => (
                            <div
                                key={index}
                                className="group relative flex justify-center items-center w-20 h-20"
                            >
                                {file?.type.split("/")[0] == "image" ? (
                                    <img
                                        src={URL.createObjectURL(file)}
                                        alt={file.name}
                                        className="w-full h-full object-cover rounded"
                                    />
                                ) : (
                                    getFileIcon(URL.createObjectURL(file))
                                )}
                                <span className="truncate max-w-[16rem] ml-20 invisible group-hover:visible absolute -bottom-8 left-1/2 -translate-x-1/2 px-2 py-1 bg-gray-800 text-white text-xs rounded whitespace-nowrap">
                                    {file?.name}
                                </span>{" "}
                                <button
                                    onClick={() => removeFile(index)}
                                    className="absolute -top-2 -right-2 bg-gray-500 text-white rounded-full p-1"
                                >
                                    <X size={12} />
                                </button>
                            </div>
                        ))}
                    </div>
                ) : null}

                {showMembersTags &&
                    activeChat?.members?.filter((member) =>
                        member.name
                            .toLowerCase()
                            .startsWith(filteredMembersTagsQuery.toLowerCase())
                    ).length > 0 ? (
                    <div className="absolute bottom-full w-full max-h-48 overflow-y-auto py-4 px-8 bg-gray-100/60 dark:bg-gray-800/80 border-t dark:border-gray-700 border-gray-200">
                        {activeChat?.members
                            ?.filter((member) =>
                                member.name
                                    .toLowerCase()
                                    .startsWith(filteredMembersTagsQuery.toLowerCase())
                            )
                            ?.map((member) => (
                                <div
                                    key={member.id}
                                    onClick={() => handleMemberTagClick(member)}
                                    className="flex items-center gap-3 p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg cursor-pointer transition-colors"
                                >
                                    {member.avatar ? (
                                        <img
                                            src={member.avatar}
                                            alt={`${member.name.split(" ")[0][0]}`}
                                            className="w-8 h-8 rounded-full object-cover border dark:border-gray-500 border-gray-300"
                                        />
                                    ) : (
                                        <div className="capitalize w-8 h-8 rounded-full bg-primary-500 text-white flex items-center justify-center text-sm font-medium">
                                            {member.name.split(" ")[0][0]}
                                            {member.name.split(" ")[1][0]}
                                        </div>
                                    )}
                                    <span className="capitalize text-sm font-medium dark:text-gray-200">
                                        {member.name}
                                    </span>
                                </div>
                            ))}
                    </div>
                ) : null}

                {showPicker ? (
                    <div
                        className={`${floating ? "h-[250px]" : "h-[380px]"
                            } w-full flex flex-col items-center bg-white/70 dark:bg-gray-800/70 border border-gray-400/30 overflow-y-auto rounded-t-2xl`}
                    >
                        {/* TOGGLE VIEW  */}
                        {floating ? null : (
                            <div className=" flex justify-center mt-1 space-x-12  w-full p-1 px-2 my-1">
                                <>
                                    <button
                                        onClick={() => togglePicker("gif")}
                                        className={`font-bold rounded-full  ${pickerType === "gif" &&
                                            " p-2 px-3 bg-gray-600 text-white "
                                            }`}
                                    >
                                        GIFs
                                    </button>
                                    <button
                                        onClick={() => togglePicker("emoji")}
                                        className={`font-bold rounded-full  ${pickerType === "emoji" &&
                                            " p-2 px-3 bg-gray-600 text-white"
                                            }`}
                                    >
                                        Emoji
                                    </button>
                                </>
                            </div>
                        )}
                        {pickerType === "gif" && (
                            <>
                                <input
                                    type="text"
                                    placeholder="Search GIFs"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className={`${floating
                                            ? "py-0 my-3 placeholder:text-sm"
                                            : "py-2 mb-4  mt-1"
                                        } w-[70%]   px-3 border dark:bg-gray-700 rounded-3xl mx-auto`}
                                />
                                <Grid
                                    width={floating ? 290 : 600}
                                    columns={3}
                                    fetchGifs={fetchGifs}
                                    onGifClick={handleGifSelect}
                                    noLink={false}
                                    key={searchQuery}
                                />
                            </>
                        )}
                        {pickerType === "emoji" && (
                            <EmojiPicker
                                width="100%"
                                height="100%"
                                onEmojiClick={handleEmojiClick}
                                lazyLoadEmojis={true}
                                searchDisabled
                                theme={currentTheme as Theme}
                                className="bg-white/70 dark:bg-[#1a24325b] !border-0 !rounded-t-none"
                            />
                        )}
                    </div>
                ) : null}

                <div
                    className={`relative flex items-end justify-between ${!floating ? "px-4 sm:px-6 md:px-5 py-3" : "p-2"
                        } border-t border-gray-200 dark:border-gray-700/60`}
                >
                    {floating ? (
                        <EllipsisVertical
                            className="cursor-pointer mb-4 mr-1"
                            onClick={toggleFloatingActionMenu}
                        />
                    ) : null}

                    <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileChange}
                        className="hidden"
                        multiple
                    />
                    {floating && isfloatingActionMenuOpen ? (
                        <div className="flex flex-col items-center gap-4 z-[9999999999] absolute bottom-full left-0 bg-white dark:bg-gray-800 dark:text-white  border dark:border-gray-600/60 border-gray-200 border-b-0 border-l-0  rounded-tr-md  p-2">
                            <button
                                className="shrink-0 text-gray-400 dark:text-gray-500 hover:text-gray-500 dark:hover:text-gray-400 "
                                onClick={handleAttachmentClick}
                            >
                                <span className="sr-only">Add attachment</span>
                                <Paperclip size={19} />
                            </button>
                            {/* GIFS  */}
                            <button
                                className="shrink-0 text-gray-400 dark:text-gray-500 hover:text-gray-500 dark:hover:text-gray-400"
                                onClick={() => {
                                    setShowPicker((prev) => !prev);
                                    setPickerType("gif");
                                }}
                            >
                                <span className="sr-only">Add GIF</span>
                                <ImagePlay
                                    size={19}
                                    className={`${showPicker && pickerType == "gif" ? "text-primary-500" : ""
                                        }`}
                                />
                            </button>
                        </div>
                    ) : null}

                    {!floating ? (
                        <>
                            <input
                                type="file"
                                ref={fileInputRef}
                                onChange={handleFileChange}
                                className="hidden"
                                multiple
                            />
                            <button
                                className="shrink-0 mb-3 text-gray-400 dark:text-gray-500 hover:text-gray-500 dark:hover:text-gray-400 mr-3"
                                onClick={handleAttachmentClick}
                            >
                                <span className="sr-only">Add attachment</span>
                                <Paperclip />
                            </button>
                            <button
                                className="shrink-0 mb-3 text-gray-400 dark:text-gray-500 hover:text-gray-500 dark:hover:text-gray-400 mr-3"
                                onClick={() => {
                                    setShowPicker((prev) => !prev);
                                    setPickerType("gif");
                                }}
                            >
                                <span className="sr-only">Add GIF</span>
                                <ImagePlay />
                            </button>
                        </>
                    ) : null}
                    {/* MAIN INPUT + EMOJI + MIC  */}
                    <form className="grow flex" onSubmit={handleSubmit}>
                        <div className={`grow ${floating ? "mr-0" : "mr-3"} relative`}>
                            <div className="relative">
                                <textarea
                                    ref={textareaRef}
                                    name="message-input"
                                    id="message-input"
                                    className={`form-input ${floating ? "pr-24" : "pr-28"
                                        } w-full bg-gray-100 dark:bg-gray-800 rounded-2xl focus:bg-white dark:focus:bg-gray-800 placeholder-gray-500 py-2 px-3`}
                                    placeholder="Type a message"
                                    value={messageInput}
                                    onChange={handleTextareaInput}
                                    onKeyDown={handleKeyDown}
                                    onPaste={handlePaste}
                                    disabled={isSending}
                                    rows={1}
                                    style={{
                                        resize: "none",
                                        minHeight: "40px",
                                        maxHeight: "150px",
                                        overflow: "hidden",
                                        lineHeight: "20px",
                                    }}
                                    onClick={() =>
                                        dispatch(
                                            setActiveChatAndSync({
                                                type: MaxmizedType as ChatTypes,
                                                id: MaxmizedId,
                                                name: MaxmizedName,
                                            })
                                        )
                                    }
                                />
                                <div className="absolute right-2 bottom-4 flex items-center gap-2">
                                    <MessageCircleDashed
                                        className={`w-5 h-5 cursor-pointer ${isSpecialMessage ? "text-yellow-500" : ""
                                            }`}
                                        onClick={toggleSpecialMessage}
                                    />
                                    <Mic
                                        className={`w-5 h-5 cursor-pointer ${isRecording ? "text-red-500" : ""
                                            }`}
                                        onClick={handleMicClick}
                                    />
                                    <Laugh
                                        className={`w-5 h-5 cursor-pointer ${pickerType === "emojiReaction" ? "text-primary-600" : ""
                                            }`}
                                        onClick={toggleEmojiReaction}
                                    />
                                </div>
                            </div>
                            <div className="absolute top-[-140%] right-2">
                                {pickerType === "emojiReaction" && (
                                    <>
                                        <div>
                                            <X
                                                onClick={() => {
                                                    setShowPicker(false);
                                                    setPickerType("");
                                                }}
                                                className="cursor-pointer mb-[-1%]  border border-gray-400 dark:border-gray-400 rounded-full"
                                                size={16}
                                            />
                                        </div>
                                        <EmojiPicker
                                            width="100%"
                                            height="100%"
                                            onEmojiClick={handleEmojiClick}
                                            lazyLoadEmojis={true}
                                            searchDisabled
                                            theme={currentTheme as Theme}
                                            reactionsDefaultOpen={true}
                                            allowExpandReactions={false}
                                            className="!bg-white/60 dark:!bg-[#1a24325b] !border-gray-300"
                                        />
                                    </>
                                )}
                            </div>
                        </div>
                        <button
                            type="submit"
                            className={`h-fit self-end mb-2 ${floating ? "p-2 mb-2 rounded-lg ml-2" : "btn p-1"
                                } text-gray-100 hover:bg-gray-200 dark:text-gray-800 dark:hover:bg-gray-800 whitespace-nowrap`}
                            disabled={isSending}
                        >
                            <Send className="w-6 h-6 text-primary-500" />
                        </button>
                    </form>
                </div>
            </div>
        );
    } else {
        return <></>;
    }
}

export default MessagesFooter;
