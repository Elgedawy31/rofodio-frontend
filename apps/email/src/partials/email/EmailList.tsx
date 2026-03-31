import React, { useState } from 'react';
import { 
  Trash2, 
  ChevronLeft, 
  ChevronRight, 
  Check, 
  Calendar
} from 'lucide-react';
// import dayjs from 'dayjs';
import Checkbox from './CheckBox';
import ErrorMessage from './ErrorMessage';
import DeleteConfirmation from './DeleteConfirmation';
import Loading from './EmailLoading';
import EmailListItem from './EmailListItem';

import { Email } from "@rofodio/types/emails";

export interface EmailListProps {
  emails?: Email[];
  total?: number;
  loading?: boolean;
  error?: string | null;
  currentPage?: number;
  mailsPerPage?: number;
  onPageChange?: (page: number) => void;
  setDeleted?: React.Dispatch<React.SetStateAction<boolean>>;
  onDelete?: (emailIds: number | number[]) => Promise<void>;
  onSelect?: (checked: boolean) => void;
}

// const TABS = [
//   { id: 'primary', label: 'All Primary' },
//   { id: 'social', label: 'Social' },
//   { id: 'promotions', label: 'Promotions' },
//   { id: 'updates', label: 'Updates' }
// ];

const groupEmailsByDate = (emails: Email[]): { [key: string]: Email[] } => {
    const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const yesterday = today - 86400000; // 24 hours in milliseconds

  return emails.reduce((groups: { [key: string]: Email[] }, email: Email) => {
    const emailDate = new Date(email.date);
    const emailTimestamp = new Date(
      emailDate.getFullYear(),
      emailDate.getMonth(),
      emailDate.getDate()
    ).getTime();

    let groupKey;
    if (emailTimestamp === today) {
      groupKey = 'TODAY';
    } else if (emailTimestamp === yesterday) {
      groupKey = 'YESTERDAY';
    } else {
      groupKey = 'EARLIER';
    }

    if (!groups[groupKey]) {
      groups[groupKey] = [];
    }
    groups[groupKey].push(email);
    return groups;
  }, {});
};

const EmailList: React.FC<EmailListProps> = ({
  emails = [],
  total = 0,
  loading = false,
  error = null,
  currentPage = 1,
  mailsPerPage = 10,
  onPageChange = () => {},
  setDeleted = () => {},
  onDelete = () => {},
  onSelect = () => {}
}) => {
  // const [activeTab, setActiveTab] = useState<string>('primary');
  const [isDeleteModalOpen, setDeleteModalOpen] = useState<boolean>(false);
  const [selectedEmails, setSelectedEmails] = useState<Set<number>>(new Set());
  const groupedEmails = groupEmailsByDate(emails);
  const totalPages = Math.ceil(total / mailsPerPage);

  const handleSelectAll = (checked: boolean) => {
    const newSelected = checked
      ? new Set<number>(
          Object.values(groupedEmails)
            .flat()
            .map((email) => email.uid)
        )
      : new Set<number>();

    setSelectedEmails(newSelected);
    onSelect(checked);
  };

  const handleEmailSelect = (emailId: number, checked: boolean) => {
    const newSelected = new Set(selectedEmails);
    checked ? newSelected.add(emailId) : newSelected.delete(emailId);
    setSelectedEmails(newSelected);
  };

  const handlePagination = (direction: "next" | "prev") => {
    const newPage =
      direction === "next"
        ? Math.min(currentPage + 1, totalPages)
        : Math.max(currentPage - 1, 1);

    if (newPage !== currentPage) {
      onPageChange(newPage);
    }
  };

  const handleDelete = () => {
    if (selectedEmails.size > 0) {
      onDelete([...selectedEmails]);
      setDeleteModalOpen(false);
    }
  };

  if (loading) return <Loading />;
  if (error) return <ErrorMessage message={error} />;

  return (
    <div className="flex flex-col h-full bg-white dark:bg-gray-800"
    style={{maxHeight: 'calc(100vh - 280px)'}}>
      {/* Main Content */}
      <div className="flex-1 w-full overflow-y-auto custom-scrollbar"
      >
        {Object.entries(groupedEmails).map(([date, dateEmails], index) => (
          <div key={date} className={index !== 0 ? 'mt-4' : ''}
          >
            {/* Date Header */}
            <div className="flex items-center h-12 px-4 sticky top-0 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 lg:h-5 lg:w-5 text-gray-500" />
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  {date}
                </span>
              </div>
            </div>

            {/* Email Items */}
            <div className="divide-y divide-gray-200 dark:divide-gray-700 overflow-y-auto custom-scrollbar"
            >
              {dateEmails.map((email) => (
                <EmailListItem
                  key={email.uid}
                  id={email.uid}
                  from={email.from}
                //   to={email.to}
                  subject={email.subject?.length > 15 
                    ? `${email.subject?.slice(0, 15)}...` 
                    : email.subject || 'No Subject'}
                  preview={email?.text?.length > 70 
                    ? `${email.text?.slice(0, 70)}...` 
                    : email?.text || 'No preview available'}
                  time={email.date}
                  isUnread={!email.seen}
                  withAttachments={email.attachments?.length > 0}
                  checked={selectedEmails.has(email.uid)}
                  onCheck={(checked) => handleEmailSelect(email.uid, checked)}
                  setDeleted={setDeleted}
                />
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="px-4 py-3 border-t border-gray-200 dark:border-gray-700 flex items-center justify-between bg-white dark:bg-gray-800">
        {/* Selection Controls */}
        <div className="flex items-center gap-4">
          <Checkbox
            checked={selectedEmails.size > 0 && selectedEmails.size === emails.length}
            onChange={handleSelectAll}
          />
          <button
            onClick={() => setDeleteModalOpen(true)}
            className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            disabled={selectedEmails.size === 0}
          >
            <Trash2 className="h-5 w-5 text-gray-700 dark:text-gray-300" />
          </button>
        </div>

        {/* Pagination */}
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-700 dark:text-gray-300">
            {`${(currentPage - 1) * mailsPerPage + 1}-${Math.min(currentPage * mailsPerPage, total)} of ${total}`}
          </span>
          
          <div className="flex items-center gap-2">
            <button
              onClick={() => handlePagination('prev')}
              disabled={currentPage === 1}
              className={`p-1 rounded-full transition-colors
                ${currentPage === 1 
                  ? 'text-gray-400 cursor-not-allowed' 
                  : 'text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700'
                }`}
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <button
              onClick={() => handlePagination('next')}
              disabled={currentPage === totalPages}
              className={`p-1 rounded-full transition-colors
                ${currentPage === totalPages 
                  ? 'text-gray-400 cursor-not-allowed' 
                  : 'text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700'
                }`}
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <DeleteConfirmation
        title="Delete Emails"
        isOpen={isDeleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={handleDelete}
        folderName={`${selectedEmails.size} ${selectedEmails.size === 1 ? 'email' : 'emails'}`}
      />
    </div>
  );
};

export default EmailList;