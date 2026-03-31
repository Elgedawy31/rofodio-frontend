import React, { useState, useRef, useEffect } from "react";
import Transition from "@rofodio/ui/transition";
import MembersDropdown from "@rofodio/ui/members-dropdown";
import { useSelector } from "react-redux";

interface User {
  id: string | number;
  name: {
    first: string;
    last: string;
  };
  avatar?: string;
}

interface AssignNumberModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (memberId: string) => void;
  status?: string;
}

const AssignNumberModal: React.FC<AssignNumberModalProps> = ({ isOpen, onClose, onConfirm, status }) => {
  const modalContent = useRef<HTMLDivElement>(null);
  const { users } = useSelector((state: any) => state.auth);
  const [selectedMembers, setSelectedMembers] = useState<(string)[]>([]);

  // close on click outside
  useEffect(() => {
    const clickHandler = ({ target }: MouseEvent) => {
      if (!isOpen || modalContent.current?.contains(target as Node)) return;
      onClose();
      setSelectedMembers([]);
    };
    document.addEventListener("click", clickHandler);
    return () => document.removeEventListener("click", clickHandler);
  });

  // close if the esc key is pressed
  useEffect(() => {
    const keyHandler = ({ keyCode }: KeyboardEvent) => {
      if (!isOpen || keyCode !== 27) return;
      onClose();
      setSelectedMembers([]);
    };
    document.addEventListener("keydown", keyHandler);
    return () => document.removeEventListener("keydown", keyHandler);
  });

  const handleConfirm = () => {
    if (selectedMembers.length > 0) {
      onConfirm(selectedMembers[0]); // Pass the first selected member ID
    }
  };

  return (
    <>
      {/* Modal backdrop */}
      <Transition
        className="fixed inset-0 bg-gray-900 bg-opacity-30 z-50 transition-opacity"
        show={isOpen}
        enter="transition ease-out duration-200"
        enterStart="opacity-0"
        enterEnd="opacity-100"
        leave="transition ease-out duration-100"
        leaveStart="opacity-100"
        leaveEnd="opacity-0"
        aria-hidden="true"
      />
      {/* Modal dialog */}
      <Transition
        className="fixed inset-0 z-50 flex items-center my-4 justify-center px-4 sm:px-6"
        role="dialog"
        aria-modal="true"
        show={isOpen}
        enter="transition ease-in-out duration-200"
        enterStart="opacity-0 translate-y-4"
        enterEnd="opacity-100 translate-y-0"
        leave="transition ease-in-out duration-200"
        leaveStart="opacity-100 translate-y-0"
        leaveEnd="opacity-0 translate-y-4"
      >
        <div
          ref={modalContent}
          className="bg-white dark:bg-gray-800 rounded-lg shadow-lg max-w-md w-full"
        >
          {/* Modal header */}
          <div className="px-5 py-3 border-b border-gray-200 dark:border-gray-700/60">
            <div className="flex justify-between items-center">
              <div className="font-semibold text-gray-800 dark:text-gray-100">
                Assign Number
              </div>
              <button
                className="text-gray-400 dark:text-gray-500 dark:text-gray-300 hover:text-gray-500 dark:text-gray-300 dark:hover:text-gray-400"
                onClick={() => {
                  onClose();
                  setSelectedMembers([]);
                }}
              >
                <div className="sr-only">Close</div>
                <svg className="w-4 h-4 fill-current">
                  <path d="M7.95 6.536l4.242-4.243a1 1 0 111.415 1.414L9.364 7.95l4.243 4.242a1 1 0 11-1.415 1.415L7.95 9.364l-4.243 4.243a1 1 0 01-1.414-1.415L6.536 7.95 2.293 3.707a1 1 0 011.414-1.414L7.95 6.536z" />
                </svg>
              </button>
            </div>
          </div>
          {/* Modal content */}
          <div className="p-5">
            <div className="mb-4">
              <MembersDropdown
                options={users?.map((user: User) => ({
                  id: user?.id,
                  name: `${user?.name?.first} ${user?.name?.last}`,
                  avatar: user?.avatar,
                }))}
                selectedMembers={selectedMembers}
                onSelect={(member) => setSelectedMembers([member.id])} // Only allow single selection
                onRemove={() => setSelectedMembers([])}
                showSelectedMembers={false}
                showSingleMember={true}
                showSelectAll={false}
              />
            </div>
            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  setSelectedMembers([]);
                }}
                className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirm}
                disabled={status === "loading" || selectedMembers.length === 0}
                className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-md text-sm font-medium focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {status === "loading" ? "Assigning..." : "Assign"}
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </>
  );
};

export default AssignNumberModal;
