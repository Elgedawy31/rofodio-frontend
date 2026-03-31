import React, { useEffect, useState, useCallback, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
    fetchChannelAttachments,
    fetchGroupAttachments,
    fetchDirectAttachments,
    fetchChannelById,
    fetchGroupById,
} from "@rofodio/store/chats-slice";
import {
    X,
    ChevronLeft,
    ChevronRight,
    Download,
    ExternalLink,
    Plus,
    Trash2,
} from "lucide-react";
import axios from "axios";
import { getFileIcon, isImageFile } from "@rofodio/utils/utils";
import FullScreenImage from "@rofodio/ui/full-screen-image";
import { uploadFiles } from "@rofodio/store/files-slice";
import ConfirmationModal from "@rofodio/ui/confirmation-modal";
import { getAuthHeaders } from "@rofodio/utils/utils";
import { AppDispatch, RootState } from "../../store/Store";
import showToast from "@rofodio/utils/show-toast";

type AttachmentsSidebarProps = {
    isOpen: boolean | string;
    setIsOpen: React.Dispatch<React.SetStateAction<"attachments" | "files" | "">>;
    floating?: boolean;
};

function AttachmentsSidebar({
    isOpen,
    setIsOpen,
    floating,
}: AttachmentsSidebarProps) {
    const dispatch = useDispatch<AppDispatch>();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const sidebarRef = useRef<HTMLDivElement>(null);
    const { user: signedUser } = useSelector((state: RootState) => state.auth);
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [fileToDelete, setFileToDelete] = useState<string | null>(null);

    const { activeChat, channels, groups } = useSelector(
        (state: RootState) => state.chats
    );
    const attachments = useSelector((state: RootState) => {
        if (!activeChat.id || !activeChat.type) return null;
        return state.chats.attachments[activeChat.type]?.[activeChat.id];
    });
    const loadInfo = useSelector((state: RootState) => {
        if (!activeChat.id || !activeChat.type) return null;
        return state.chats.attachmentsLoadInfo[activeChat.type]?.[activeChat.id];
    });

    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = floating ? 4 : 5;
    const [fullScreenImage, setFullScreenImage] = useState(null);


    const handleFileUpload = async (
        event: React.ChangeEvent<HTMLInputElement>
    ) => {
        const files = event.target.files ? Array.from(event.target.files) : [];
        if (files.length === 0) return;

        try {
            // First upload files to get their names
            const uploadResults = await Promise.all(
                files.map((file) => dispatch(uploadFiles([file])))
            );

            const uploadedFileNames = uploadResults
                .filter((res) => res.type.includes("fulfilled"))
                .map((res) => res.payload)
                .map((innerArray) => innerArray[0].name);

            // Then add the file names to the channel
            await axios.put(
                `${import.meta.env.VITE_API_BASE_URL}/channels/${activeChat.id
                }/add-file`,
                {
                    files: uploadedFileNames,
                },
                getAuthHeaders()
            );
            showToast("Files uploaded successfully", "success");

            if (!activeChat?.id) return;
            // Refresh the files list
            if (activeChat.type === "channel") {
                dispatch(fetchChannelById(activeChat.id));
            } else if (activeChat.type === "group") {
                dispatch(fetchGroupById(activeChat.id));
            }
        } catch (error: any) {
            showToast(
                error.response?.data?.message || "Failed to upload files",
                "error"
            );
        }
    };

    const handleDeleteFile = async () => {
        if (!fileToDelete) return;

        try {
            await axios.put(
                `${import.meta.env.VITE_API_BASE_URL}/channels/${activeChat.id
                }/remove-file`,
                {
                    files: [fileToDelete],
                },
                getAuthHeaders()
            );
            showToast("File deleted successfully", "success");

            if (!activeChat?.id) return;
            // Refresh the files list
            if (activeChat.type === "channel") {
                dispatch(fetchChannelById(activeChat.id));
            } else if (activeChat.type === "group") {
                dispatch(fetchGroupById(activeChat.id));
            }
        } catch (error: any) {
            showToast(
                error.response?.data?.message || "Failed to delete file",
                "error"
            );
        } finally {
            setDeleteModalOpen(false);
            setFileToDelete(null);
        }
    };

    const fetchAttachments = useCallback(() => {
        if (!activeChat.id || (loadInfo && loadInfo.fullyLoaded)) return;

        let fetchAction;
        switch (activeChat.type) {
            case "channel": {
                fetchAction = fetchChannelAttachments({
                    channelId: activeChat.id,
                    page: currentPage,
                    limit: itemsPerPage,
                });
                break;
            }
            case "group": {
                fetchAction = fetchGroupAttachments({
                    groupId: activeChat.id,
                    page: currentPage,
                    limit: itemsPerPage,
                });
                break;
            }
            case "dm": {
                const id1 = activeChat.id.split("_")[1];
                const id2 = activeChat.id.split("_")[2];
                const userId = id1 == signedUser?.id ? id2 : id1;

                fetchAction = fetchDirectAttachments({
                    otherUserId: userId,
                    page: currentPage,
                    limit: itemsPerPage,
                });
                break;
            }
        }
        if (fetchAction) {
            // @ts-expect-error Expected type error due to dynamic action type
            dispatch(fetchAction);
        }
    }, [activeChat, currentPage, dispatch, loadInfo]);

    useEffect(() => {
        if (isOpen && (!attachments || (loadInfo && !loadInfo.fullyLoaded))) {
            fetchAttachments();
        }
    }, [isOpen, activeChat.id, currentPage]);

    // Handle clicking outside to close the sidebar
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (isOpen && sidebarRef.current && !sidebarRef.current.contains(event.target as Node)) {
                setIsOpen("");
            }
        };

        if (isOpen) {
            document.addEventListener("mousedown", handleClickOutside);
        }

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [isOpen, setIsOpen]);

    const handleNextPage = () => {
        if (currentPage != attachments?.pagination?.totalPages) {
            setCurrentPage((prev) => prev + 1);
        }
    };

    const handlePrevPage = () => {
        if (currentPage > 1) {
            setCurrentPage((prev) => prev - 1);
        }
    };

    const handleAttachmentClick = (attachment: any) => {
        if (isImageFile(attachment.url)) {
            setFullScreenImage(attachment.url);
        } else {
            window.open(attachment.url, "_blank");
        }
    };

    const handleDownload = (e: React.MouseEvent, url: string) => {
        e.stopPropagation();
        const link = document.createElement("a");
        link.href = url;
        link.download = url.split("/").pop() || "";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = currentPage * itemsPerPage;
    const displayedAttachments = attachments?.attachments?.slice(
        startIndex,
        endIndex
    );

    return (
        <div
            ref={sidebarRef}
            className={`absolute right-0  bottom-0 ${floating ? "w-full h-[73%] top-14 pt-3" : "w-3/4 lg:w-3/4 top-0 pt-6"
                } bg-white dark:bg-opacity-95 bg-opacity-80 dark:bg-gray-800 shadow-lg transition-transform duration-300 ease-in-out transform border-l border-opacity-20 border-gray-300 dark:border-gray-700/70 ${!floating ? (isOpen ? "translate-x-0" : "translate-x-full") : ""
                }   ${floating ? (isOpen ? " translate-x-0" : "translate-x-full hidden") : ""
                } z-10 overflow-y-auto`}
        >
            {/* Hidden file input */}
            <input
                type="file"
                ref={fileInputRef}
                className="hidden"
                onChange={handleFileUpload}
                multiple
            />

            {/* =========================ATTACHMENTS==========================  */}
            {isOpen == "attachments" &&
                attachments &&
                attachments.attachments.length > 0 &&
                displayedAttachments?.length ? (
                <>
                    {/*  pagination  */}
                    <div className="flex justify-between items-center px-3 py-0 ">
                        <div className="flex justify-start items-center gap-6 mx-auto">
                            <button
                                onClick={handlePrevPage}
                                disabled={currentPage === 1}
                                className={`cursor-pointer p-1 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 bg-gray-400/20 rounded`}
                            >
                                <ChevronLeft size={20} />
                            </button>
                            <span className="text-sm">Page {currentPage}</span>
                            <button
                                onClick={handleNextPage}
                                disabled={currentPage == attachments?.pagination?.totalPages}
                                className={`cursor-pointer p-1 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 bg-gray-400/20 rounded`}
                            >
                                <ChevronRight size={20} />
                            </button>
                        </div>

                        <button
                            onClick={() => setIsOpen("")}
                            className="px-1 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
                        >
                            <X size={20} />
                        </button>
                    </div>
                    {/*  attachments  */}
                    <div className="p-4 grid grid-cols-2 gap-4">
                        {displayedAttachments?.map((attachment: any, index: number) => (
                            <div
                                key={`${attachment.messageId}-${attachment.url}-${index}`}
                                className="border border-gray-200 dark:border-gray-700 rounded-lg p-2 cursor-pointer relative"
                                onClick={() => handleAttachmentClick(attachment)}
                            >
                                {isImageFile(attachment.url) ? (
                                    <img
                                        src={attachment.url}
                                        alt={attachment.url}
                                        className={`w-fit mx-auto ${floating ? "h-16" : "h-32"
                                            } object-fit  rounded-lg`}
                                    />
                                ) : (
                                    <div
                                        className={`w-full ${floating ? "h-16" : "h-32"
                                            } flex items-center justify-center bg-gray-100 dark:bg-gray-700 rounded-lg`}
                                    >
                                        {getFileIcon(attachment.url)}
                                    </div>
                                )}
                                <p className="mt-2 text-sm truncate">
                                    {attachment?.url?.split("_")[1]}
                                </p>
                                <div className="absolute top-2 right-2 flex space-x-2">
                                    <button
                                        onClick={(e) => handleDownload(e, attachment.url)}
                                        className="p-1 bg-white dark:bg-gray-800 rounded-full shadow-md"
                                    >
                                        <Download size={16} />
                                    </button>
                                    {!isImageFile(attachment.url) && (
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                window.open(attachment.url, "_blank");
                                            }}
                                            className="p-1 bg-white dark:bg-gray-800 rounded-full shadow-md"
                                        >
                                            <ExternalLink size={16} />
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </>
            ) : isOpen == "attachments" ? (
                <div className={`px-2 text-xs mx-auto w-fit mt-4`}>
                    {attachments?.isLoading && isOpen == "attachments"
                        ? "Loading attachments..."
                        : isOpen == "attachments" && !attachments?.isLoading
                            ? "There are no attachments in this chat."
                            : null}
                </div>
            ) : null}

            {/* =========================FILES==========================  */}
            {isOpen == "files" && activeChat?.type !== "dm" ? (
                <div className="flex flex-col">
                    <Plus
                        className="text-primary-500 self-end mx-4 cursor-pointer hover:text-primary-600 transition-colors"
                        onClick={() => fileInputRef.current?.click()}
                    />
                    <div className="p-4 grid grid-cols-2 gap-4">
                        {activeChat?.type == "channel"
                            ? channels?.list
                                ?.find((channel) => channel._id === activeChat.id)
                                ?.files?.map((file, index) => (
                                    <div
                                        key={`${file.messageId}-${file}-${index}`}
                                        className="border border-gray-200 dark:border-gray-700 rounded-lg p-2 cursor-pointer relative group"
                                        onClick={() => handleAttachmentClick(file)}
                                    >
                                        {isImageFile(file) ? (
                                            <img
                                                src={file}
                                                alt={file}
                                                className={`w-fit mx-auto ${floating ? "h-16" : "h-32"
                                                    } object-fit rounded-lg`}
                                            />
                                        ) : (
                                            <div
                                                className={`w-full ${floating ? "h-16" : "h-32"
                                                    } flex items-center justify-center bg-gray-100 dark:bg-gray-700 rounded-lg`}
                                            >
                                                {getFileIcon(file)}
                                            </div>
                                        )}
                                        <p className="mt-2 text-sm truncate">{file}</p>
                                        <div className="absolute top-2 right-2 flex space-x-2 p-1">
                                            <button
                                                onClick={(e) => handleDownload(e, file)}
                                                className="p-1 bg-white dark:bg-gray-800 rounded-full shadow-md"
                                            >
                                                <Download size={16} />
                                            </button>
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    setFileToDelete(file);
                                                    setDeleteModalOpen(true);
                                                }}
                                                className="p-1 bg-white dark:bg-gray-800 rounded-full shadow-md text-red-500 hover:text-red-600"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </div>
                                ))
                            : groups?.list
                                ?.find((group) => group._id === activeChat.id)
                                ?.files?.map((file, index) => (
                                    <div
                                        key={`${file.messageId}-${file}-${index}`}
                                        className="border border-gray-200 dark:border-gray-700 rounded-lg p-2 cursor-pointer relative group"
                                        onClick={() => handleAttachmentClick(file)}
                                    >
                                        {isImageFile(file) ? (
                                            <img
                                                src={file}
                                                alt={file}
                                                className={`w-fit mx-auto ${floating ? "h-16" : "h-32"
                                                    } object-fit rounded-lg`}
                                            />
                                        ) : (
                                            <div
                                                className={`w-full ${floating ? "h-16" : "h-32"
                                                    } flex items-center justify-center bg-gray-100 dark:bg-gray-700 rounded-lg`}
                                            >
                                                {getFileIcon(file)}
                                            </div>
                                        )}
                                        <p className="mt-2 text-sm truncate">{file}</p>
                                        <div className="absolute top-2 right-2 flex space-x-2 p-1">
                                            <button
                                                onClick={(e) => handleDownload(e, file)}
                                                className="p-1 bg-white dark:bg-gray-800 rounded-full shadow-md"
                                            >
                                                <Download size={16} />
                                            </button>
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    setFileToDelete(file);
                                                    setDeleteModalOpen(true);
                                                }}
                                                className="p-1 bg-white dark:bg-gray-800 rounded-full shadow-md text-red-500 hover:text-red-600"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                    </div>
                </div>
            ) : null}

            {fullScreenImage && (
                <FullScreenImage
                    src={fullScreenImage}
                    alt="Full screen image"
                    onClose={() => setFullScreenImage(null)}
                />
            )}

            <ConfirmationModal
                isOpen={deleteModalOpen}
                onClose={() => {
                    setDeleteModalOpen(false);
                    setFileToDelete(null);
                }}
                onConfirm={handleDeleteFile}
                title="Delete File"
                message={`Are you sure you want to delete ${fileToDelete ? fileToDelete.split("_")[1] : "this file"}? This action cannot be undone.`}
                type="delete"
            />
        </div>
    );
}

export default AttachmentsSidebar;
