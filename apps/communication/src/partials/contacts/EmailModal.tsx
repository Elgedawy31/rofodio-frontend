import React, { useState, useRef } from "react";
import { Send, X } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import showToast from "@rofodio/utils/show-toast";
import UniTxtEditor from "@rofodio/ui/uni-txt-editor";
import { RootState } from "@/store/store";

interface EmailModalProps {
  isOpen: boolean;
  onClose: () => void;
  recipientId: string;
  emailAddress: string;
}

const EmailModal: React.FC<EmailModalProps> = ({ isOpen, onClose, recipientId, emailAddress }) => {
  if (!isOpen) return null;

  const [emailSubject, setEmailSubject] = useState<string>("");
  const [emailContent, setEmailContent] = useState<string>("");
  const [isSending, setIsSending] = useState<boolean>(false);
  const [emailError, setEmailError] = useState<string | null>(null);
  const { user } = useSelector((state: RootState) => state.auth);

  const handleSendEmail = async () => {
    if (!emailSubject || !emailContent) {
      setEmailError("Subject and message are required");
      return;
    }

    setIsSending(true);
    setEmailError(null);

    try {
      const emailData = {
        to: [emailAddress],
        subject: emailSubject,
        html: emailContent,
        text: emailContent.replace(/<[^>]*>/g, ""),
        sourceEmail: user?.email,
        trackingId: "4jdbgti6y1y",
        cc: [],
        bcc: [],
        attachments: []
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
      onClose();
    } catch (err: any) {
      console.error("Email send error:", err);
      setEmailError((err as Error).message || "Network error occurred");
      showToast(err?.message || "An unexpected error occurred", "error");
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50" onClick={(e) => e.stopPropagation()}>
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg w-3/5 sm:w-full max-w-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-between items-center p-4 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-medium text-gray-900 dark:text-white">
            Send Email to {emailAddress}
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-500 dark:text-gray-300 dark:hover:text-gray-300"
          >
            <X size={20} />
          </button>
        </div>

        <div className="pl-4 pr-1 pb-4">
          <div className="space-y-4">
            <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Subject
                </label>
                <input
                  value={emailSubject}
                  onChange={(e) => setEmailSubject(e.target.value)}
                  className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-primary-500 focus:border-primary-500"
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
              {emailError && (
                <p className="text-red-500 text-sm">{emailError}</p>
              )}
            </div>
            <div className="flex justify-end pr-3 ">
              <button
                onClick={handleSendEmail}
                disabled={isSending}
                className={`px-4 py-2 rounded-lg flex items-center gap-2 ${isSending
                  ? "bg-gray-300 text-gray-500 dark:text-gray-300 dark:bg-gray-600 dark:text-gray-400 cursor-not-allowed"
                  : "bg-primary-600 text-white hover:bg-primary-700"
                  }`}
              >
                {isSending ? (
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
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmailModal;
