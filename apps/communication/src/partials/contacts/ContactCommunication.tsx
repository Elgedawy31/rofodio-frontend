import React, { useState, useEffect } from "react";
import { MessageSquareMore, FileText, Send, Mail, Paperclip, File } from "lucide-react";
import moment from "moment";
import { useDispatch, useSelector } from "react-redux";
import { useParams } from "react-router-dom";
import UniTxtEditor from "@rofodio/ui/uni-txt-editor";
import RenderMessages from "../../partials/components/RenderMessages";
import InboxFooter from "../../partials/contacts/InboxFooter";
import { AppDispatch, RootState } from "../../store/store";
import { getContactConversation } from "../../store/slices/smsSlice";
import { addNote, fetchContactById } from "@rofodio/store/contacts-slice";
import showToast from "@rofodio/utils/show-toast";

export interface Message {
  _id: string;
  sender?: {
    _id?: string;
    name?: {
      first?: string;
      last?: string;
    };
  };
  recipients?: {
    id: string;
    _id?: string;
    isDeleted?: boolean;
  }[];
  messageBody?: string;
  createdAt: string;
  status?: "sent" | "delivered" | string;
  mediaUrls?: string[];
}

interface Note {
  id: string;
  content: string;
  category: string;
  createdAt: string;
}

interface ContactCommunicationProps {
  smsRef: React.RefObject<HTMLDivElement>;
  emails?: { email: string; emailType: string }[];
}

const ContactCommunication = ({
  smsRef,
  emails = [],
}: ContactCommunicationProps) => {
  const { id } = useParams();
  const dispatch = useDispatch<AppDispatch>();
  const [activeTab, setActiveTab] = useState<string>("sms");
  const [noteContent, setNoteContent] = useState<string>("");
  const [noteCategory, setNoteCategory] = useState<string>("");
  const [showErrors, setShowErrors] = useState<boolean>(false);
  const [emailContent, setEmailContent] = useState<string>("");
  const [emailSubject, setEmailSubject] = useState<string>("");
  const [isSendingEmail, setIsSendingEmail] = useState<boolean>(false);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [selectedEmail, setSelectedEmail] = useState<string>(
    emails.length > 0 ? emails[0].email : ""
  );
  const [attachments, setAttachments] = useState<Array<{
    filename: string;
    content: string;
    contentType: string;
    size: number;
  }>>([]);

  useEffect(() => {
    if (emails.length > 0 && !selectedEmail) {
      setSelectedEmail(emails[0].email);
    }
  }, [emails, selectedEmail]);

  // Get data from Redux store
  const conversation = useSelector(
    (state: RootState) => state.sms.conversation
  ) as any;
  const { selectedContact } = useSelector((state: RootState) => state.contacts);
  const notes = selectedContact?.notes || [];

  const { user: currentUser } = useSelector((state: RootState) => state.auth);
  const currentUserId = currentUser?.id

  // Fetch conversation data when component mounts or id changes
  useEffect(() => {
    if (id) {
      dispatch(getContactConversation({ contactId: id, contactId2: currentUserId} as any));
    }
  }, [id, dispatch]);

  // Handle adding a note
  const handleAddNote = () => {
    setShowErrors(true);

    if (!noteContent || !noteCategory) {
      return;
    }

    if (!id) return;
    try {
      dispatch(
        addNote({
          id,
          contactNote: {
            content: noteContent,
            category: noteCategory,
          },
        } as any)
      ).then(() => {
        dispatch(fetchContactById(id));
        setNoteContent("");
        setNoteCategory("");
        setShowErrors(false);
      });
      showToast("Note added successfully", "success");
    } catch (error: any) {
      console.error("Failed to add a note:", error);
      showToast(error?.message || "An unexpected error occurred", "error");
    }
  };

  return (
    <div className="mt-8">
      <div className="flex border-b border-gray-200 dark:border-gray-700 mb-6">
        <button
          className={`px-4 py-2 font-medium ${activeTab === "sms"
            ? "text-primary-600 border-b-2 border-primary-600"
            : "text-gray-500 dark:text-gray-300"
            }`}
          onClick={() => setActiveTab("sms")}
        >
          <div className="flex items-center gap-2">
            <MessageSquareMore size={18} />
            SMS
          </div>
        </button>
        {emails.length > 0 && (
          <button
            className={`px-4 py-2 font-medium ${activeTab === "email"
              ? "text-primary-600 border-b-2 border-primary-600"
              : "text-gray-500 dark:text-gray-300"
              }`}
            onClick={() => setActiveTab("email")}
          >
            <div className="flex items-center gap-2">
              <Mail size={18} />
              Email
            </div>
          </button>
        )}
        <button
          className={`px-4 py-2 font-medium ${activeTab === "notes"
            ? "text-primary-600 border-b-2 border-primary-600"
            : "text-gray-500 dark:text-gray-300"
            }`}
          onClick={() => setActiveTab("notes")}
        >
          <div className="flex items-center gap-2">
            <FileText size={18} />
            Notes
          </div>
        </button>
      </div>

      {activeTab === "sms" && (
        <div
          ref={smsRef}
          className="flex flex-col justify-between items-center bg-white border border-gray-200 dark:border-gray-700 dark:bg-gray-900 rounded-lg p-4 h-96 overflow-y-auto"
        >
          {conversation && conversation.data && conversation.data.length > 0 ? (
            <div className="space-y-4 w-full">
              {conversation.data.map((msg: Message) => (
                <RenderMessages key={msg._id} msg={msg} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-[74%] text-gray-500 dark:text-gray-300">
              <MessageSquareMore size={48} className="mb-2 opacity-50" />
              <p>No messages yet</p>
            </div>
          )}
          <div className="mt-4 w-full">
            {id && (
              <InboxFooter
                testId={id}
                type="single"
                selectedChat={null}
                groupId={null}
              />
            )}
          </div>
        </div>
      )}

      {activeTab === "email" && (
        <div className="bg-white border border-gray-200 dark:border-gray-700 rounded-lg  dark:bg-gray-800 p-4">
          <div className="mb-4">
            <h4 className="font-medium mb-2">Send Email</h4>
            <div className="space-y-3">
              {emails.length > 0 && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    To
                  </label>
                  <select
                    value={selectedEmail}
                    onChange={(e) => setSelectedEmail(e.target.value)}
                    className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white"
                  >
                    {emails.map((email) => (
                      <option className='dark:bg-gray-800' key={email.email} value={email.email}>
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
              <div className="flex justify-between items-center">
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
                  onClick={async () => {
                    if (!emailSubject || !emailContent) {
                      setEmailError("Subject and message are required");
                      return;
                    }

                    setIsSendingEmail(true);
                    setEmailError(null);

                    try {
                      // Process any inline images from the editor
                      const processedHtml = emailContent;
                      const emailData = {
                        to: [selectedEmail],
                        subject: emailSubject,
                        html: processedHtml,
                        text: processedHtml.replace(/<[^>]*>/g, ""),
                        attachments: [...attachments],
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
                      setEmailContent("");
                      setEmailSubject("");
                      setActiveTab("sms")
                    } catch (err: any) {
                      console.error("Email send error:", err);
                      setEmailError(
                        (err as Error).message || "Network error occurred"
                      );
                      showToast(
                        err?.message || "An unexpected error occurred",
                        "error"
                      );
                    } finally {
                      setIsSendingEmail(false);
                    }
                  }}
                  disabled={isSendingEmail}
                  className={`px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 flex items-center gap-2 ${isSendingEmail ? "opacity-50 cursor-not-allowed" : ""
                    }`}
                >
                  {isSendingEmail ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Sending...
                    </>
                  ) : (
                    <>
                      <Send size={16} />
                      Send Email
                    </>
                  )}
                </button>
                {emailError && (
                  <p className="text-red-500 text-sm mt-2">{emailError}</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === "notes" && (
        <div className="bg-white border border-gray-200 dark:border-gray-700 dark:bg-gray-800 rounded-lg p-4">
          <div className="mb-4">
            <h4 className="font-medium mb-2">Add a Note</h4>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Category
                </label>
                <select
                  value={noteCategory}
                  onChange={(e) => setNoteCategory(e.target.value)}
                  className={`w-full border ${showErrors && !noteCategory
                    ? "border-red-500"
                    : "border-gray-300 dark:border-gray-600"
                    } rounded-lg px-3 py-2 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white`}
                >
                  <option className='dark:bg-gray-800' value="">Select a category</option>
                  <option className='dark:bg-gray-800' value="General">General</option>
                  <option className='dark:bg-gray-800' value="Meeting">Meeting</option>
                  <option className='dark:bg-gray-800' value="Follow-up">Follow-up</option>
                  <option className='dark:bg-gray-800' value="Important">Important</option>
                </select>
                {showErrors && !noteCategory && (
                  <p className="text-red-500 text-sm mt-1">
                    Category is required
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Note
                </label>
                <textarea
                  value={noteContent}
                  onChange={(e) => setNoteContent(e.target.value)}
                  className={`w-full border ${showErrors && !noteContent
                    ? "border-red-500"
                    : "border-gray-300 dark:border-gray-600"
                    } rounded-lg px-3 py-2 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white`}
                  rows={3}
                  placeholder="Add a note about this contact..."
                ></textarea>
                {showErrors && !noteContent && (
                  <p className="text-red-500 text-sm mt-1">
                    Note content is required
                  </p>
                )}
              </div>
              <div className="flex justify-end">
                <button
                  onClick={handleAddNote}
                  className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 flex items-center gap-2"
                >
                  <Send size={16} />
                  Add Note
                </button>
              </div>
            </div>
          </div>

          <div className="mt-6">
            <h4 className="font-medium mb-3">Notes History</h4>
            <div className="space-y-3 max-h-[300px] custom-scrollbar overflow-y-auto">
              {notes && notes.length > 0 ? (
                notes.map((note: Note) => (
                  <div
                    key={note.id}
                    className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <span className="inline-block px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200 text-xs font-medium rounded">
                        {note.category}
                      </span>
                      <span className="text-sm text-gray-500 dark:text-gray-300">
                        {moment(note.createdAt).format("MMM DD, YYYY h:mm A")}
                      </span>
                    </div>
                    <p className="text-gray-700 dark:text-gray-300">
                      {note.content}
                    </p>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-gray-500 dark:text-gray-300">
                  No notes available
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ContactCommunication;
