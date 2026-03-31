import React, { useState } from 'react';
import { Paperclip, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { selectEmailData } from "@rofodio/store/email-slice";
import dayjs from 'dayjs';

import Checkbox from './CheckBox';
import DeleteConfirmation from './DeleteConfirmation';
import { moveEmail, deleteEmail } from "@rofodio/store/email-slice";
import { AppDispatch } from "../../store/Store";
import showToast from '@rofodio/utils/show-toast';

interface EmailListItemProps {
  id: number;
  from: string;
  subject?: string;
  preview?: string;
  time: string;
  isUnread: boolean;
  withAttachments?: boolean;
  checked?: boolean;
  onCheck?: (checked: boolean) => void;
  setDeleted?: (prev: boolean) => void;
}

const EmailListItem: React.FC<EmailListItemProps> = ({
  id,
  from,
  subject,
  preview,
  time,
  isUnread,
  withAttachments,
  checked = false,
  onCheck = () => {},
  setDeleted = () => {}
}) => {
  const [isDeleteModalOpen, setDeleteModalOpen] = useState(false);
  const dispatch = useDispatch<AppDispatch>();
  const { box } = useSelector(selectEmailData);

  const formatTime = (timestamp: string) => {
    const date = dayjs(timestamp);
    const now = dayjs();

    if (date.isSame(now, 'day')) {
      return date.format('HH:mm');
    } 
    if (date.isSame(now.subtract(1, 'day'), 'day')) {
      return `Yesterday ${date.format('HH:mm')}`;
    }
    return date.format('MMM D, YYYY');
  };

  const handleDelete = async () => {
    try {
      if (box !== "INBOX.Trash") {
        await dispatch(moveEmail({
          uid: id,
          sourceFolder: box,
          destinationFolder: "INBOX.Trash"
        })).unwrap();
      } else {
        await dispatch(deleteEmail({ box, uid: id })).unwrap();
      }
      setDeleted(true);
    } catch (err) {
      showToast("Error during delete operation", "error");  
    }
  };

  const handleCheckboxClick = (e: React.MouseEvent) => {
    if (e && e.stopPropagation) {
      e.stopPropagation();
    }
    onCheck(!checked);
  };

  const handleTrashClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDeleteModalOpen(true);
  };

  return (
    <div 
      className={`group transition-colors duration-200
        ${isUnread 
          ? 'bg-blue-50 dark:bg-blue-900/20 dark:text-gray-50' 
          : 'hover:bg-gray-50 dark:hover:bg-gray-800 text-black dark:text-white'
        }`}
    >
      <div className="overflow-x-auto">
        <div className="flex items-center px-4 py-4 min-w-full">
          {/* Checkbox */}
          <div className="mr-4" onClick={handleCheckboxClick}>
            <Checkbox checked={checked} onChange={() => onCheck(!checked)} />
          </div>

          {/* Email Content */}
          <Link 
            to={`email/${id}`} 
            className="flex-1 min-w-0 flex items-center gap-3"
          >
            {/* Sender Info */}
            <div className="min-w-[240px]">
              {from && (
                <div className="flex flex-col">
                  <span className={`${isUnread 
                    ? 'font-medium text-gray-900 dark:text-gray-100' 
                    : 'text-gray-600 dark:text-gray-400'}`}
                  >
                    {from.split(" ")[0]}
                  </span>
                  <span className={`text-sm ${isUnread 
                    ? 'text-gray-700 dark:text-gray-300' 
                    : 'text-gray-500 dark:text-gray-500'}`}
                  >
                    {from.split(" ").slice(1).join(" ")}
                  </span>
                </div>
              )}
            </div>

            {/* Email Preview */}
            <div className="hidden sm:flex flex-1 min-w-0 items-center gap-2">
              <span className={`truncate ${isUnread 
                ? 'font-medium text-gray-900 dark:text-gray-100' 
                : 'text-gray-600 dark:text-gray-400'}`}
              >
                {subject} - {preview}
              </span>
              {withAttachments && (
                <Paperclip className="h-4 w-4 flex-shrink-0 text-gray-400" />
              )}
            </div>

            {/* Time and Actions */}
            <div className="ml-4 flex items-center">
              <span className="group-hover:hidden whitespace-nowrap text-sm text-gray-500">
                {formatTime(time)}
              </span>
              <button
                onClick={handleTrashClick}
                className="hidden group-hover:block p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              >
                <Trash2 className="h-5 w-5 text-gray-400 hover:text-red-500" />
              </button>
            </div>
          </Link>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <DeleteConfirmation
        title="Delete Email"
        isOpen={isDeleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={handleDelete}
        folderName={subject}
      />
    </div>
  );
};

export default EmailListItem;
