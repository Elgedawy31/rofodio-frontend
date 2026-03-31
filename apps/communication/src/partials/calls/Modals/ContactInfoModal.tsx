import React, { useState, MouseEvent, ChangeEvent, useEffect } from "react";
import juice from "juice";
import {
  X,
  StickyNote,
  PhoneOutgoing,
  ArrowBigLeft,
  MessageSquareMore,
  Mail,
  Send,
  Paperclip,
  File,
} from "lucide-react";
import UniTxtEditor from "@rofodio/ui/uni-txt-editor";
import { useDispatch, useSelector } from "react-redux";
import { addNote } from "@rofodio/store/contacts-slice";
import CallHistoryItem from "../CallHistoryItem";
import { UseCall } from "host/call-context";
import { AppDispatch, RootState } from "./../../../store/store";
import {
  sendSMS,
  getContactConversation,
} from "../../../store/slices/smsSlice";
import RenderMessages from "../../../partials/components/RenderMessages";
import { Message } from "../../../partials/contacts/ContactCommunication";
import showToast from "@rofodio/utils/show-toast";
import { Contact } from "@/lib/contacts";

interface ContactNote {
  content: string;
  category: string;
}

interface CallHistory {
  direction: string;
  duration: number;
  id: string;
  recordingUrl: string;
  status: string;
  timestamp: string;
  type: string;
}

// interface ContactDetails {
//   id: string | number;
//   firstName: string;
//   lastName: string;
//   phoneNumber: string;
//   avatar?: string;
//   callHistory?: CallHistory[];
//   emails: Emails[];
// }

interface ContactInfoModalProps {
  contactDetails: Contact | null;
  isOpen: boolean;
  onClose: () => void;
}

const ContactInfoModal = ({
  contactDetails,
  isOpen,
  onClose,
}: ContactInfoModalProps) => {
  const { initiateCall } = UseCall();
  const dispatch = useDispatch<AppDispatch>();
  const [view, setView] = useState<"main" | "notes" | "sms" | "email">("main");
  const [noteContent, setNoteContent] = useState<string>("");
  const [noteCategory, setNoteCategory] = useState<string>("");
  const [smsContent, setSmsContent] = useState<string>("");
  const [emailContent, setEmailContent] = useState<string>("");
  const [emailSubject, setEmailSubject] = useState<string>("");
  const [isSending, setIsSending] = useState<"sms" | "email" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedEmail, setSelectedEmail] = useState<string>(
    contactDetails?.emails?.[0]?.email || ""
  );
  const [attachments, setAttachments] = useState<Array<{
    filename: string;
    content: string;
    contentType: string;
    size: number;
  }>>([]);

  const conversation = useSelector(
    (state: RootState) => state.sms.conversation
  ) as any;

  const { user: currentUser } = useSelector((state: RootState) => state.auth);
  const currentUserId = currentUser?.id

  useEffect(() => {
    if (contactDetails?.id && view === "sms") {
      dispatch(
        getContactConversation({ contactId: String(contactDetails.id), contactId2: currentUserId } as any)
      );
    }
  }, [contactDetails?.id, view, dispatch]);

  const handleBackdropClick = (e: MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      onClose();
      setError(null);
    }
  };

  const handleCallClick = (
    e: MouseEvent<HTMLButtonElement>,
    contact: Contact
  ) => {
    e.stopPropagation();
    initiateCall(contact?.phoneNumber || "");
  };

  if (isOpen && !contactDetails) {
    return <>No contact details found</>;
  }
  if (!isOpen) return null;

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);

    const formattedTime = date.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
    return formattedTime;
  };

  const formatDuration = (duration: number) => {
    const minutes = Math.floor(duration / 60);
    const seconds = duration % 60;
    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
  };

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-[9999]"
      onClick={handleBackdropClick as React.MouseEventHandler<HTMLDivElement>}
    >
      <div
        className={`bg-white dark:bg-gray-800 rounded-xl ${view === "email" ? "w-[800px]" : "w-full max-w-sm"} shadow-xl relative overflow-hidden ${["notes", "sms"].includes(view) ? "h-[500px]" : ""} ${view === "email" && "h-[800px] overflow-y-auto custom-scrollbar"}`}
      >
        {/* Header */}
        <div className="flex justify-between items-center p-4 ">
          <h2 className="text-lg font-medium">Contact Info</h2>
          <button
            onClick={onClose}
            className={`text-gray-500 dark:text-gray-300 hover:text-gray-700 ${["notes", "email", "sms"].includes(view) ? "hidden" : ""}`}
          >
            <X
              size={20}
              className="hover:text-gray-300 cursor-pointer"
              onClick={onClose}
            />
          </button>
        </div>

        {/* Main View */}
        <div
          className={`transform transition-transform duration-300 ${["notes", "email", "sms"].includes(view)
            ? "-translate-x-full"
            : "translate-x-0"
            }`}
        >
          {/* Contact Details */}
          <div className="flex flex-col items-center text-center gap-3 px-4 pb-6">
            <div className="w-16 h-16 rounded-full overflow-hidden">
              <img
                src={contactDetails?.avatar || "/avatar.png"}
                alt="Contact"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex flex-col items-center">
              <h3 className="text-lg font-medium">
                {contactDetails?.firstName + " " + contactDetails?.lastName}
              </h3>
              <span className="text-gray-600 dark:text-gray-300 dark:text-gray-300">
                {contactDetails?.phoneNumbers &&
                  contactDetails?.phoneNumbers.length > 0 &&
                  contactDetails.phoneNumbers[0].phone}
              </span>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex justify-center space-x-6 mb-6">
            <button
              className="flex flex-col items-center rounded-xl border border-gray-200 dark:border-gray-500 gap-1 px-2 pb-2"
              onClick={() => setView("notes")}
            >
              <div className="w-12 h-12 flex items-center justify-center">
                <StickyNote
                  size={20}
                  className="text-gray-700 dark:text-gray-300"
                />
              </div>
              <span className="text-xs text-gray-600 dark:text-gray-300 dark:text-gray-300">
                Note
              </span>
            </button>
            <button
              className="flex flex-col items-center rounded-xl border border-gray-200 dark:border-gray-500 gap-1 px-2 pb-2"
              onClick={() => setView("sms")}
            >
              <div className="w-12 h-12 flex items-center justify-center">
                <MessageSquareMore
                  size={20}
                  className="text-gray-700 dark:text-gray-300"
                />
              </div>
              <span className="text-xs text-gray-600 dark:text-gray-300 dark:text-gray-300">
                SMS
              </span>
            </button>
            {contactDetails?.emails && contactDetails?.emails.length > 0 && (
              <button
                className="flex flex-col items-center rounded-xl border border-gray-200 dark:border-gray-500 gap-1 px-2 pb-2"
                onClick={() => setView("email")}
              >
                <div className="w-12 h-12 flex items-center justify-center">
                  <Mail
                    size={20}
                    className="text-gray-700 dark:text-gray-300"
                  />
                </div>
                <span className="text-xs text-gray-600 dark:text-gray-300 dark:text-gray-300">
                  Email
                </span>
              </button>
            )}
            <button
              className="flex flex-col items-center rounded-xl border border-gray-200 dark:border-gray-500  gap-1 px-2 pb-2 hover:bg-green-300 group "
              onClick={(e) =>
                contactDetails && handleCallClick(e, contactDetails)
              }
            >
              <div className="w-12 h-12  flex items-center justify-center">
                <PhoneOutgoing
                  size={20}
                  className="text-gray-700 dark:text-gray-300 dark:group-hover:text-white group-hover:text-black"
                />
              </div>
              <span className="text-xs text-gray-600 dark:text-gray-300 dark:text-gray-300 dark:group-hover:text-white group-hover:text-black">
                Call
              </span>
            </button>
          </div>

          {/* Call History */}
          <div
            className={`px-4 pb-6 space-y-1 ${contactDetails?.callHistory && contactDetails?.callHistory?.length > 0 ? "h-64" : ""} overflow-y-auto custom-scrollbar`}
          >
            {contactDetails?.callHistory &&
              contactDetails?.callHistory.length > 0 &&
              contactDetails.callHistory.map((call) => {
                return (
                  <CallHistoryItem
                    key={call.id}
                    time={formatTime(call.timestamp)}
                    type={call.type}
                    duration={formatDuration(call.duration)}
                  />
                );
              })}
          </div>
        </div>

        {/* Notes View */}
        <div
          className={`absolute inset-0 transform transition-transform duration-300 ${view === "notes" ? "translate-x-0" : "translate-x-full"
            }`}
        >
          <div className="flex flex-col justify-center p-6 h-full mt-4">
            <div className="flex w-full items-center justify-start gap-2 mb-4">
              <button
                onClick={() => setView("main")}
                className="self-center text-gray-600 dark:text-gray-300 dark:text-gray-300 hover:text-gray-800 dark:hover:text-gray-100"
              >
                <ArrowBigLeft size={28} />
              </button>
              <h3 className="text-md font-semibold">Add Note</h3>
            </div>
            <textarea
              placeholder="Your notes"
              rows={4}
              value={noteContent}
              onChange={(e: ChangeEvent<HTMLTextAreaElement>) =>
                setNoteContent(e.target.value)
              }
              className="w-full h-[60%] bg-transparent border border-gray-200 dark:border-gray-600 rounded-lg p-3 mb-4 text-gray-700 dark:text-gray-200 placeholder-gray-500 resize-none focus:ring-2 focus:ring-primary-500"
            />
            <div className="flex justify-between items-center gap-4 mt-4">
              <select
                value={noteCategory}
                onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                  setNoteCategory(e.target.value)
                }
                className="flex-1 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg px-4 py-2 text-gray-700 dark:text-gray-200 focus:ring-2 focus:ring-primary-500"
              >
                <option className='dark:bg-gray-800' value="">Select a category</option>
                <option className='dark:bg-gray-800' value="General">General</option>
                <option className='dark:bg-gray-800' value="Meeting">Meeting</option>
                <option className='dark:bg-gray-800' value="Follow-up">Follow-up</option>
                <option className='dark:bg-gray-800' value="Important">Important</option>
              </select>
              <button
                onClick={() => {
                  if (noteContent && noteCategory && contactDetails) {
                    try {
                      dispatch(
                        addNote({
                          id: String(contactDetails.id),
                          contactNote: {
                            content: noteContent,
                            category: noteCategory,
                          } as ContactNote,
                        })
                      );
                      showToast("Note added successfully", "success");
                      setNoteContent("");
                      setNoteCategory("");
                      setView("main");
                    } catch (error: any) {
                      console.error("Failed to add a note:", error);
                      showToast(
                        error?.message || "An unexpected error occurred",
                        "error"
                      );
                    }
                  }
                }}
                className="whitespace-nowrap px-6 py-2 bg-primary-600 text-white rounded-full hover:bg-primary-700 disabled:opacity-50"
                disabled={!noteContent || !noteCategory}
              >
                Add Note
              </button>
            </div>
          </div>
        </div>

        {/* SMS View */}
        <div
          className={`absolute inset-0 transform transition-transform duration-300 ${view === "sms" ? "translate-x-0" : "translate-x-full"
            }`}
        >
          <div className="flex flex-col justify-center p-6 h-full mt-4">
            <div className="flex w-full items-center justify-start gap-2 mb-4">
              <button
                onClick={() => setView("main")}
                className="self-center text-gray-600 dark:text-gray-300 dark:text-gray-300 hover:text-gray-800 dark:hover:text-gray-100"
              >
                <ArrowBigLeft size={28} />
              </button>
              <h3 className="text-md font-semibold">Send SMS</h3>
            </div>
            <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4 h-[60%] overflow-y-auto mb-4">
              {contactDetails?.id && conversation?.data?.length > 0 ? (
                <div className="space-y-4">
                  {conversation.data.map((msg: Message) => (
                    <RenderMessages key={msg._id} msg={msg} />
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-gray-500 dark:text-gray-300">
                  <MessageSquareMore size={48} className="mb-2 opacity-50" />
                  <p>No messages yet</p>
                </div>
              )}
            </div>
            <div className="flex items-center gap-2 mt-4">
              <input
                type="text"
                placeholder="Type your message..."
                value={smsContent}
                onChange={(e) => setSmsContent(e.target.value)}
                className="flex-1 border border-gray-200 dark:border-gray-600 rounded-lg px-3 py-2 bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-200"
              />
              <button
                className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50"
                disabled={!smsContent || isSending === "sms"}
                onClick={async () => {
                  if (!smsContent) {
                    setError("Message cannot be empty");
                    return;
                  }
                  setIsSending("sms");
                  setError(null);

                  try {
                    const smsData = {
                      recipientIds: [contactDetails?.id],
                      messageBody: smsContent,
                    };

                    await dispatch(sendSMS(smsData as any)).unwrap();

                    showToast("SMS sent successfully", "success");
                    setSmsContent("");
                    setView("main");
                  } catch (err: any) {
                    console.error("SMS send error:", err);
                    setError((err as Error).message || "Failed to send SMS");
                    showToast(
                      err?.message || "An unexpected error occurred",
                      "error"
                    );
                  } finally {
                    setIsSending(null);
                  }
                }}
              >
                {isSending === "sms" ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <Send size={20} />
                )}
              </button>
            </div>
            {error && view === "sms" && (
              <p className="text-red-500 text-sm mt-2">{error}</p>
            )}
          </div>
        </div>

        {/* Email View */}
        <div
          className={`absolute inset-0 transform transition-transform duration-300 ${view === "email" ? "translate-x-0" : "translate-x-full"
            }`}
        >
          <div className="flex flex-col p-6 h-full mt-4">
            <div className="flex w-full items-center justify-start gap-2 mb-4 mt-8">
              <button
                onClick={() => setView("main")}
                className="self-center text-gray-600 dark:text-gray-300 dark:text-gray-300 hover:text-gray-800 dark:hover:text-gray-100 "
              >
                <ArrowBigLeft size={28} />
              </button>
              <h3 className="text-md font-semibold">Send Email</h3>
            </div>
            <div className="space-y-3">
              {contactDetails?.emails && contactDetails.emails.length > 0 && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    To
                  </label>
                  <select
                    value={selectedEmail}
                    onChange={(e) => setSelectedEmail(e.target.value)}
                    className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white"
                  >
                    {contactDetails.emails.map((email) => (
                      <option className='dark:bg-gray-800' key={email._id} value={email.email}>
                        {email.email} ({email.emailType})
                      </option>
                    ))}
                  </select>
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Subject
                </label>
                <input
                  value={emailSubject}
                  onChange={(e) => setEmailSubject(e.target.value)}
                  className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white"
                  placeholder="Email subject"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Message
                </label>
                <UniTxtEditor
                  content={emailContent}
                  label="Email Content"
                  isRequired
                  minHeight='300px'
                  features={{
                    formatting: true,
                    lists: true,
                    headings: true,
                    links: true,
                    mentions: false,
                    alignment: true,
                    code: true,
                    emojis: true,
                    images: true,
                  }}
                  onChange={setEmailContent}
                  portalContainer={null}
                />
              </div>
            </div>
            <div className="flex justify-between items-center mt-4">
              <div className="flex items-center gap-4">
                {/* File Upload */}
                <label className="cursor-pointer">
                  <Paperclip className="h-5 w-5 text-gray-600 dark:text-gray-300" />
                  <input
                    type="file"
                    multiple
                    className="hidden"
                    onChange={async (e) => {
                      const files = Array.from(e.target.files || []);
                      const newAttachments = await Promise.all(
                        files.map(async (file) => {
                          const base64Content = await new Promise<string>((resolve) => {
                            const reader = new FileReader();
                            reader.readAsDataURL(file);
                            reader.onloadend = () => {
                              const base64 = (reader.result as string).split(",")[1];
                              resolve(base64);
                            };
                          });

                          return {
                            filename: file.name,
                            content: base64Content,
                            contentType: file.type,
                            size: file.size,
                          };
                        })
                      );

                      setAttachments((prev) => [...prev, ...newAttachments]);
                    }}
                  />
                </label>

                {/* Attachments */}
                {attachments.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {attachments.map((file, index) => (
                      <span
                        key={index}
                        className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800 gap-2 group hover:bg-gray-200"
                      >
                        <File className="h-4 w-4" />
                        <span>{file.filename}</span>
                        <button
                          type="button"
                          onClick={() => {
                            setAttachments((prev) =>
                              prev.filter((_, i) => i !== index)
                            );
                          }}
                          className="ml-1 text-gray-400 hover:text-red-500 rounded-full p-0.5 focus:outline-none"
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-3 w-3"
                            viewBox="0 0 20 20"
                            fill="currentColor"
                          >
                            <path
                              fillRule="evenodd"
                              d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                              clipRule="evenodd"
                            />
                          </svg>
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <button
                className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 flex items-center gap-2 disabled:opacity-50"
                disabled={
                  !emailSubject || !emailContent || isSending === "email"
                }
                onClick={async () => {
                  if (!emailSubject || !emailContent) {
                    setError("Subject and message are required");
                    return;
                  }
                  setIsSending("email");
                  setError(null);

                  try {
                    //* sending email to the first email in emails array
                    const trackingId = Math.random().toString(36).substring(2);
                    const trackingPixel = `<img src="${import.meta.env.VITE_DOMAIN_NAME
                      }/api/email/tracking/${trackingId}" alt="" class="tracking-pixel" />`;

                    const finalHtml = emailContent + trackingPixel;
                    const inlinedHtml = juice(finalHtml, {
                      preserveMediaQueries: true,
                      preserveFontFaces: true,
                      preserveKeyFrames: true,
                      removeStyleTags: false,
                      insertPreservedExtraCss: true,
                      extraCss: `
                        .tracking-pixel { width:1px; height:1px; position:absolute; bottom:0; right:0; opacity:0; }
                        .align-center { text-align: center !important; }
                        .align-right { text-align: right !important; }
                        .align-justify { text-align: justify !important; }
                      `,
                    });

                    const emailData = {
                      to: [selectedEmail],
                      subject: emailSubject,
                      html: inlinedHtml,
                      text: emailContent.replace(/<[^>]*>/g, ""),
                      attachments: [...attachments],
                      trackingId,
                    };

                    const response = await fetch(
                      `${import.meta.env.VITE_DOMAIN_NAME}/api/email/send`,
                      {
                        method: "POST",
                        credentials: "include",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify(emailData),
                      }
                    );

                    const result = await response.json();

                    if (!result?.success) {
                      throw new Error(result.error || "Failed to send email");
                    }

                    showToast("Email sent successfully", "success");
                    setEmailSubject("");
                    setEmailContent("");
                    setView("main");
                  } catch (err: any) {
                    console.error("Email send error:", err);
                    setError((err as Error).message || "Failed to send email");
                    showToast(
                      err?.message || "An unexpected error occurred",
                      "error"
                    );
                  } finally {
                    setIsSending(null);
                  }
                }}
              >
                {isSending === "email" ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    <Send size={16} />
                    Send Email
                  </>
                )}
              </button>
            </div>
            {error && view === "email" && (
              <p className="text-red-500 text-sm mt-2">{error}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactInfoModal;
