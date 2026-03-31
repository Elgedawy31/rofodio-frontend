import React, { useEffect, useState, useCallback, useRef } from 'react';
import { AppDispatch, type RootState } from '../../store/Store';
import type { Email } from '@rofodio/types/emails';

interface ButtonProps {
    children: React.ReactNode;
    variant?: 'default' | 'ghost' | 'outline';
    size?: 'default' | 'icon';
    className?: string;
    onClick?: (e?: React.MouseEvent<HTMLButtonElement>) => void;
    disabled?: boolean;
    title?: string;
}

interface AvatarProps {
    children: React.ReactNode;
    className?: string;
}

interface AlertProps {
    variant?: 'default' | 'destructive';
    children: React.ReactNode;
    className?: string;
}

interface Attachment {
    filename: string;
    size: number;
    contentType: string;
    content: {
        data: number[];
        type?: string;
    } | string;
}

// interface Email extends EmailType {
//     uid: string;
//     seen?: boolean;
//     html?: string;
//     text?: string;
//     subject?: string;
//     from?: string;
//     to?: string;
//     cc?: string;
//     date?: string;
//     attachments?: Attachment[];
// }
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { moveEmail, deleteEmail, addFlag, readMailBox, readEmail } from '@rofodio/store/email-slice';
import DOMPurify from 'dompurify';
import {
    ArrowLeft,
    Archive,
    Trash2,
    AlertTriangle,
    FolderUp,
    AtSign,
    Users,
    ChevronUp,
    Reply,
    ReplyAll,
    File
} from 'lucide-react';

import Loading from './EmailLoading';
import Compose from './Compose';
import { parseRecipients, getSenderName } from "@rofodio/utils/general";
import showToast from '@rofodio/utils/show-toast';

const Button: React.FC<ButtonProps> = ({
    children,
    variant = 'default',
    size = 'default',
    className = '',
    onClick,
    disabled = false,
    title = ''
}) => {
    const baseStyles = 'inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 text-black dark:text-white';

    const variantStyles = {
        default: 'bg-primary-500 hover:bg-primary-500/90',
        ghost: 'hover:bg-gray-200 dark:hover:bg-gray-900',
        outline: 'border dark:border-gray-500 hover:bg-gray-200 dark:hover:bg-gray-900',
    }[variant];

    const sizeStyles = {
        default: 'h-10 px-4 py-2',
        icon: 'h-10 w-10 p-0',
    }[size];

    return (
        <button
            className={`${baseStyles} ${variantStyles} ${sizeStyles} ${className}`}
            onClick={onClick}
            disabled={disabled}
            title={title}
        >
            {children}
        </button>
    );
};

const Avatar: React.FC<AvatarProps> = ({ children, className = '' }) => (
    <div className={`inline-flex items-center justify-center rounded-full bg-gray-200 ${className}`}>
        {children}
    </div>
);

const AvatarFallback: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <span className="text-gray-600 font-medium">{children}</span>
);

const Alert: React.FC<AlertProps> = ({ variant = 'default', children, className = '' }) => {
    const variantStyles = {
        default: 'bg-blue-50 text-blue-800',
        destructive: 'bg-red-50 text-red-800',
    }[variant];

    return (
        <div className={`p-4 rounded-lg ${variantStyles} ${className}`}>
            {children}
        </div>
    );
};

const AlertDescription: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <p className="text-sm">{children}</p>
);

const EmailAttachment: React.FC<{
    attachment: Attachment;
    onDownload: (attachment: Attachment) => void;
}> = ({ attachment, onDownload }) => (
    <Button
        variant="outline"
        className="group flex items-center gap-3 h-auto p-3"
        onClick={() => onDownload(attachment)}
    >
        <File className="h-8 w-8 text-blue-600" />
        <div className="flex flex-col items-start">
            <p className="text-sm font-medium text-gray-900 dark:text-gray-100 text-left truncate">
                {attachment.filename}
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400">
                {(attachment.size / 1024).toFixed(1)} KB
            </p>
        </div>
    </Button>
);

const EmailContent = () => {
    const [showScrollTop, setShowScrollTop] = useState(false);
    const [isComposeOpen, setIsComposeOpen] = useState<boolean>(false);
    const [showFolderMenu, setShowFolderMenu] = useState<boolean>(false);
    const [composeData, setComposeData] = useState<{
        to: string;
        cc: string;
        bcc: string;
        subject: string;
        message: string;
    } | undefined>(undefined);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [email, setEmail] = useState<Email | null>(null);
    const [actionStates, setActionStates] = useState({
        isDeleting: false,
        isArchiving: false,
        isSpamming: false,
        isMoving: false
    });
    const [isNewFolderLoading, setIsNewFolderLoading] = useState<boolean>(false);
    
    const folderMenuRef = useRef(null);
    const { id } = useParams();
    const navigate = useNavigate();
    const dispatch = useDispatch<AppDispatch>();
    const userDataString = localStorage.getItem('userData');
    const user: any = userDataString ? JSON.parse(userDataString) : null;
    const { emails, boxes = [] } = useSelector((state: RootState) => state.email);
    const [currentBox, setCurrentBox] = useState<string>(user?.currentFolder || 'INBOX');

    const excludedFolders = ['INBOX', 'INBOX.Trash', 'INBOX.Drafts', 'INBOX.Junk', 'INBOX.Archive', 'INBOX.Sent'];
    const availableFolders: string[] = boxes?.filter((folder: string) => !excludedFolders.includes(folder)) || [];

    useEffect(() => {
        const fetchEmail = async () => {
            try {
                // First check if email exists in Redux store
                const existingEmail = emails.find((e: any) => e.uid == id);
                if (existingEmail) {
                    setEmail(existingEmail);
                    if (!existingEmail.seen) {
                        dispatch(addFlag({ uid: Number(id), box: currentBox, flag: '\\Seen' }));
                    }
                    setLoading(false);
                    return;
                }

                // If not in store, fetch the specific page containing this email
                // First get total count to calculate required page
                const initialResult = await dispatch(readMailBox({ box: currentBox, limit: 10 }));
                if (!readMailBox.fulfilled.match(initialResult)) {
                    setError('Failed to load mailbox info');
                    return;
                }

                const uid = Number(id);
                const limit = 10;
                const positionFromEnd = initialResult.payload.total - uid + 1;
                const page = Math.ceil(positionFromEnd / limit);

                const result = await dispatch(readMailBox({ box: currentBox, page, limit }));
                if (readMailBox.fulfilled.match(result)) {
                    // After mailbox is loaded, find the email
                    const fetchedEmail = result.payload.emails.find((e: any) => e.uid == id);
                    if (fetchedEmail) {
                        setEmail(fetchedEmail);
                        if (!fetchedEmail.seen) {
                            dispatch(addFlag({ uid: Number(id), box: currentBox, flag: '\\Seen' }));
                        }
                    } else {
                        // If still not found, try fetching the email directly
                        const directResult = await dispatch(readEmail({ box: currentBox, uid }));
                        if (readEmail.fulfilled.match(directResult)) {
                            setEmail(directResult.payload);
                        } else {
                            setError('Email not found');
                        }
                    }
                } else {
                    setError('Failed to load mailbox');
                }
            } catch (err) {
                if (err instanceof Error) {
                    setError(err.message);
                } else {
                    setError(String(err));
                }
            } finally {
                setLoading(false);
            }
        };

        fetchEmail();
    }, [id, currentBox]);

    useEffect(() => {
        const handleScroll = () => setShowScrollTop(window.pageYOffset > 300);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (showFolderMenu && folderMenuRef.current && !(folderMenuRef.current as HTMLElement).contains(event.target as Node)) {
            setShowFolderMenu(false);
            }
        };
    
        if (showFolderMenu) {
            document.addEventListener('mousedown', handleClickOutside);
            return () => document.removeEventListener('mousedown', handleClickOutside);
        }
    }, [showFolderMenu]);

    const scrollToTop = useCallback(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }, []);

    const handleDownload = (attachment: Attachment): void => {
        try {
            let bufferData: number[];
            
            if (typeof attachment.content === 'string') {
                // Handle stringified JSON case
                const parsed = JSON.parse(attachment.content);
                if (parsed?.data && Array.isArray(parsed.data)) {
                    bufferData = parsed.data;
                } else {
                    throw new Error('Invalid attachment content format');
                }
            } else if (attachment.content?.data && Array.isArray(attachment.content.data)) {
                // Handle direct Buffer case
                bufferData = attachment.content.data;
            } else {
                throw new Error('Invalid attachment content format');
            }

            const blob = new Blob([new Uint8Array(bufferData)], { type: attachment.contentType });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = attachment.filename;
            document.body.appendChild(a);
            a.click();

            // Cleanup
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
        } catch (error) {

            showToast(`Failed to download ${attachment.filename}`, 'error');
        }
    };

    const handleEmailAction = async (action: 'delete' | 'archive' | 'spam' | 'move', destination?: string) => {
        if (!email) return;
        
        const actionKey = `is${action.charAt(0).toUpperCase() + action.slice(1)}ing`;
        setActionStates(prev => ({ ...prev, [actionKey]: true }));

        try {
            if (action === 'delete' && currentBox === "INBOX.Trash") {
                await dispatch(deleteEmail({ box: currentBox, uid: email.uid })).unwrap();
            } else {
                const destinationFolder = destination || {
                    'archive': 'INBOX.Archive',
                    'delete': 'INBOX.Trash',
                    'spam': 'INBOX.Junk',
                    'move': '' // Provide a default or dynamic value for 'move' if needed
                }[action];

                await dispatch(moveEmail({
                    uid: email.uid,
                    sourceFolder: currentBox,
                    destinationFolder
                })).unwrap();
            }
            navigate(-1);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setActionStates(prev => ({ ...prev, [actionKey]: false }));
        }
    };

    const handleReply = (replyAll: boolean = false) => {
        if (!email) return;
        
        const formattedDate = new Date(email.date).toLocaleString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });

        const toRecipients = replyAll ? [
            ...parseRecipients(email.to || ''),
        ]
            .map(r => r.email)
            .filter(mail => mail !== 'UNKNOWN' && mail !== getSenderName(email.from).email && mail !== user.email)
            .join(', ') : '';

        const ccRecipients = replyAll && email.cc ? [
            ...parseRecipients(email.cc || ''),
        ].map(r => r.email).join(', ') : '';

        setIsComposeOpen(true);
        setComposeData({
            to: `${getSenderName(email.from).email}${toRecipients ? ', ' + toRecipients : ''}`,
            cc: ccRecipients,
            bcc: '',
            subject: `Re: ${email.subject}`,
            message: `\n\nOn ${formattedDate}, ${email.from} wrote:\n> ${email.text}`
        });
    };

    const handleMove = async (destinationFolder: string) => {
        if (!email) return;
        
        setActionStates(prev => ({ ...prev, isMoving: true }));
        setIsNewFolderLoading(true);

        try {
            await dispatch(moveEmail({
                uid: email.uid,
                sourceFolder: currentBox,
                destinationFolder
            })).unwrap();
            navigate(-1);
        } catch (error: any) {
            showToast('Failed to move email', 'error');
        } finally {
            setIsNewFolderLoading(false);
            setShowFolderMenu(false);
        }
    };

    if (loading) return <Loading />;
    if (error) {
        return (
            <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
                <Button onClick={() => navigate(-1)} className="mt-4">
                    Go Back
                </Button>
            </Alert>
        );
    }
    if (!email) return <div>Email not found</div>;

    const sanitizedHtml = DOMPurify.sanitize(email.html || '', {
        FORBID_TAGS: ['style'],
        FORBID_ATTR: ['style'],
        ALLOW_DATA_ATTR: false,
        ADD_ATTR: ['target'],
        ADD_TAGS: ['iframe'],
        WHOLE_DOCUMENT: false
    });
    const formattedDate = new Date(email.date).toLocaleString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });

    const senderName = getSenderName(email.from).name || getSenderName(email.from).email;
    const senderInitial = senderName.charAt(0).toUpperCase();

    return (
        <div className="w-full relative  dark:bg-gray-900">
            {/* Scroll to top button */}
            {showScrollTop && (
                <Button
                    size="icon"
                    className="fixed bottom-12 right-10 z-50 rounded-full"
                    onClick={scrollToTop}
                >
                    <ChevronUp className="h-4 w-4" />
                </Button>
            )}

            {/* Compose modal */}
            {isComposeOpen && (
                <Compose
                    onClose={() => setIsComposeOpen(false)}
                    initialData={composeData}
                />
            )}

            <div className="mx-auto bg-white dark:bg-gray-800 rounded-3xl" >
                {/* Action bar */}
                <div className="p-4 border-b dark:border-gray-600 flex items-center justify-between text-black dark:text-white">
                    <Button
                        variant="ghost"
                        onClick={() => navigate(-1)}
                        className="gap-2"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        Back
                    </Button>

                    <div className="flex items-center gap-2">
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleEmailAction('archive')}
                            disabled={actionStates.isArchiving}
                            title="Archive"
                        >
                            <Archive className="h-4 w-4" />
                        </Button>

                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleEmailAction('delete')}
                            disabled={actionStates.isDeleting}
                            title="Delete"
                        >
                            <Trash2 className="h-4 w-4" />
                        </Button>

                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleEmailAction('spam')}
                            disabled={actionStates.isSpamming}
                            title="Mark as spam"
                        >
                            <AlertTriangle className="h-4 w-4" />
                        </Button>

                        {availableFolders.length > 0 && (
                            <div className="relative" ref={folderMenuRef}>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={(e: any) => {
                                        e.stopPropagation();
                                        setShowFolderMenu(!showFolderMenu);
                                    }}
                                    disabled={actionStates.isMoving}
                                    title="Move to Folder"
                                >
                                    <FolderUp className="h-4 w-4" />
                                </Button>

                                {showFolderMenu && (
                                    <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-900 rounded-md shadow-lg z-50 border dark:border-gray-600">
                                        {availableFolders.map((folder: string) => (
                                            <button
                                                key={folder}
                                                onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
                                                    e.stopPropagation()
                                                    handleEmailAction('move', folder);
                                                    setShowFolderMenu(false);
                                                }}
                                                className="block w-full text-left px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700"
                                                disabled={folder === currentBox || actionStates.isMoving}
                                            >
                                                {folder.split('.')[1] || folder}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>

                {/* Email content */}
                <div className="p-6 space-y-6">
                    {/* Header */}
                    <div className="space-y-4">
                        <div className="flex justify-between items-start">
                            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                                {email.subject}
                            </h1>
                            <time className="text-sm text-gray-500">
                                {formattedDate}
                            </time>
                        </div>

                        <div className="flex items-start gap-4">
                            <Avatar className="h-10 w-10">
                                <AvatarFallback>{senderInitial}</AvatarFallback>
                            </Avatar>

                            <div className="space-y-2">
                                <div>
                                    <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                                        {senderName}
                                    </h2>
                                    <div className="flex items-center text-sm text-gray-500">
                                        <AtSign className="h-4 w-4 mr-1" />
                                        <span>{getSenderName(email.from).email}</span>
                                    </div>
                                </div>

                                {email.to && (
                                    <div className="flex items-center text-sm text-gray-500">
                                        <Users className="h-4 w-4 mr-1" />
                                        <span className="font-medium mr-1">To:</span>
                                        <span className="truncate">
                                            {parseRecipients(email.to).map(r => r.email).join(', ')}
                                        </span>
                                    </div>
                                )}

                                {email.cc && (
                                    <div className="flex items-center text-sm text-gray-500">
                                        <Users className="h-4 w-4 mr-1" />
                                        <span className="font-medium mr-1">CC:</span>
                                        <span className="truncate">
                                            {parseRecipients(email.cc).map(r => r.email).join(', ')}
                                        </span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Attachments */}
                    {email.attachments?.length > 0 && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                            {email.attachments.map((attachment, index) => (
                                <EmailAttachment
                                    key={index}
                                    attachment={attachment}
                                    onDownload={handleDownload}
                                />
                            ))}
                        </div>
                    )}

                    {/* Email body */}
                    <div className="prose prose-sm max-w-none dark:prose-invert text-black dark:text-white">
                        {email.html ? (
                            <div dangerouslySetInnerHTML={{ __html: sanitizedHtml }} />
                        ) : (
                            <pre className="whitespace-pre-wrap font-sans text-black dark:text-white">
                                {email.text}
                            </pre>
                        )}
                    </div>
                </div>

                {/* Reply actions */}
                {(currentBox === 'INBOX' || currentBox === 'INBOX.Trash') && (
                    <div className="sticky -bottom-[17px] p-4 border-t rounded-b-3xl bg-white dark:border-gray-600 dark:bg-gray-800 flex justify-end gap-2">
                        <Button
                            variant="outline"
                            onClick={() => handleReply(false)}
                            className="gap-2"
                        >
                            <Reply className="h-4 w-4" />
                            Reply
                        </Button>
                        <Button
                            variant="outline"
                            onClick={() => handleReply(true)}
                            className="gap-2"
                        >
                            <ReplyAll className="h-4 w-4" />
                            Reply All
                        </Button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default EmailContent;
