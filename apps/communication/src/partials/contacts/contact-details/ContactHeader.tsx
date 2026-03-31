import React from "react";
import { User, MessageSquareMore, PhoneOutgoing, Mail } from "lucide-react";
import PageHeader from "../../../components/ui/PageHeader";

interface ContactHeaderProps {
  handleCall?: () => void;
  smsRef: React.RefObject<HTMLDivElement>;
  emails?: { email: string; emailType: string }[];
  renderCallButton?: () => React.ReactNode;
}

const ContactHeader: React.FC<ContactHeaderProps> = ({ handleCall, smsRef, emails = [], renderCallButton }) => {
  return (
    <PageHeader>
      <div className="flex items-center gap-2">
        <User className="text-gray-600 dark:text-gray-300" size={24} />
        <h2 className="text-lg font-medium dark:text-white">
          Contact Details
        </h2>
      </div>
      <div className="flex items-center gap-4">
        <button
          onClick={() =>
            smsRef.current?.scrollIntoView({ behavior: "smooth" })
          }
          className="px-6 py-3 border border-primary-800/30 rounded-full text-gray-700 dark:text-gray-200 dark:bg-gray-900 hover:bg-gray-50 dark:hover:bg-gray-500 flex gap-2 items-center"
        >
          <MessageSquareMore size={18} /> SMS
        </button>
        {emails && emails.length > 0 && (
          <button
            onClick={() => {
              smsRef.current?.scrollIntoView({ behavior: "smooth" });
              // Find the email tab button and click it to switch to the email tab
              setTimeout(() => {
                const emailTabButton = document.querySelector('button.flex.items-center.gap-2:has(svg + :contains("Email"))');
                if (emailTabButton instanceof HTMLElement) {
                  emailTabButton.click();
                }
              }, 300); // Small delay to ensure the scroll completes first
            }}
            className="px-6 py-3 border border-primary-800/30 rounded-full text-gray-700 dark:text-gray-200 dark:bg-gray-900 hover:bg-gray-50 dark:hover:bg-gray-500 flex gap-2 items-center"
          >
            <Mail size={18} /> Email
          </button>
        )}
        {renderCallButton ? (
          renderCallButton()
        ) : (
          <button
            className="px-6 py-3 bg-primary-700 text-white rounded-full hover:bg-primary-600 flex gap-2 items-center"
            onClick={handleCall}
          >
            <PhoneOutgoing size={18} /> Call
          </button>
        )}
      </div>
    </PageHeader>
  );
};

export default ContactHeader;
