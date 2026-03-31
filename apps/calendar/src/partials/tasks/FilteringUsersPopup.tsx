import React, { useRef, useEffect, useState } from "react";
import Transition from "@rofodio/ui/transition";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch } from "../../store/Store";
import { Select, SelectItem } from "@heroui/react";
import { getAllJobTitles, getFilteredUsers } from "@rofodio/store/auth-slice";

interface User {
  id?: string;
  _id?: string;
  jobTitle?: string | string[];
}

interface JobTitle {
  label: string;
  value: string;
}

interface FilteringUsersPopupProps {
  modalOpen: boolean;
  setModalOpen: (open: boolean) => void;
  projectMembers?: User[];
  onFilterComplete?: (filteredUsers: User[]) => void;
}

const FilteringUsersPopup: React.FC<FilteringUsersPopupProps> = ({
  modalOpen,
  setModalOpen,
  projectMembers,
  onFilterComplete,
}) => {
  const modalContent = useRef<HTMLDivElement>(null);
  const dispatch: AppDispatch = useDispatch();
  // const dispatch = useDispatch();
  const [selected, setSelected] = useState<Set<string>>(new Set([""]));
  const { jobTitles, filteredUsers } = useSelector((state: any) => state.auth);

  // Close on click outside
  useEffect(() => {
    const clickHandler = ({ target }: MouseEvent) => {
      if (!modalOpen || !modalContent.current?.contains(target as Node)) return;
      setModalOpen(false);
    };
    document.addEventListener("click", clickHandler);
    return () => document.removeEventListener("click", clickHandler);
  }, [modalOpen, setModalOpen]);

  // Fetch job titles and filtered users when modal opens
  useEffect(() => {
    if (modalOpen) {
      dispatch(getAllJobTitles());
      dispatch(getFilteredUsers({ title: "" }));
    }
  }, [dispatch, modalOpen]);

  // Close if the esc key is pressed
  useEffect(() => {
    const keyHandler = ({ keyCode }: KeyboardEvent) => {
      if (!modalOpen || keyCode !== 27) return;
      setModalOpen(false);
    };
    document.addEventListener("keydown", keyHandler);
    return () => document.removeEventListener("keydown", keyHandler);
  }, [modalOpen, setModalOpen]);

  // Fetch job titles on component mount
  useEffect(() => {
    dispatch(getAllJobTitles());
  }, [dispatch]);

  // Format job titles for the Select component
  const formattedJobTitles: JobTitle[] = jobTitles?.jobTitles
    ? jobTitles.jobTitles.map((title: string, index: number) => {
      if (index === 0) {
        return { label: "All", value: "" };
      }
      return {
        label: title,
        value: title,
      };
    })
    : [];

  const handleSelectionChange = (keys: any) => {
    setSelected(keys as Set<string>);
  };

  const handleFilter = () => {
    const selectedValue = Array.from(selected)[0] || "";
    if (projectMembers) {
      // Filter users based on project members and job title
      const filteredMembers = filteredUsers.filter((user: User) => {
        const isProjectMember = projectMembers.some(
          (member) => member._id === user.id || member._id === user._id
        );

        const hasJobTitle =
          selectedValue === "" ||
          (Array.isArray(user.jobTitle) &&
            user.jobTitle.includes(selectedValue));

        return isProjectMember && hasJobTitle;
      });

      onFilterComplete?.(filteredMembers);
      setModalOpen(false);
    } else {
      // Original behavior for team type
      dispatch(getFilteredUsers({ title: selectedValue })).then(() => {
        setModalOpen(false);
      });
    }
  };

  return (
    <>
      {/* Modal backdrop */}
      <Transition
        className="fixed inset-0 bg-gray-900 bg-opacity-30 z-50 transition-opacity"
        show={modalOpen}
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
        className="fixed inset-0 z-50 overflow-hidden flex items-center my-4 justify-center px-4 sm:px-6"
        role="dialog"
        aria-modal="true"
        show={modalOpen}
        enter="transition ease-in-out duration-200"
        enterStart="opacity-0 translate-y-4"
        enterEnd="opacity-100 translate-y-0"
        leave="transition ease-in-out duration-200"
        leaveStart="opacity-100 translate-y-0"
        leaveEnd="opacity-0 translate-y-4"
      >
        <div
          ref={modalContent}
          className="bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-auto max-w-md w-full max-h-full"
        >
          {/* Modal header */}
          <div className="px-5 py-3 border-b border-gray-200 dark:border-gray-700/60">
            <div className="flex justify-between items-center">
              <div className="font-semibold text-gray-800 dark:text-gray-100">
                Filter Users
              </div>
              <button
                className="text-gray-400 dark:text-gray-500 hover:text-gray-500 dark:hover:text-gray-400"
                onClick={() => setModalOpen(false)}
              >
                <div className="sr-only">Close</div>
                <svg className="w-4 h-4 fill-current">
                  <path d="M7.95 6.536l4.242-4.243a1 1 0 111.415 1.414L9.364 7.95l4.243 4.242a1 1 0 11-1.415 1.415L7.95 9.364l-4.243 4.243a1 1 0 01-1.414-1.415L6.536 7.95 2.293 3.707a1 1 0 011.414-1.414L7.95 6.536z" />
                </svg>
              </button>
            </div>
          </div>
          <div className="p-5">
            <div className="flex items-center gap-3">
              <label className="text-sm text-default-700 dark:text-default-500 font-medium">
                Job Title:
              </label>

              <Select
                items={formattedJobTitles}
                variant="bordered"
                aria-label="Select job title"
                placeholder="Select a job title"
                selectedKeys={selected}
                onSelectionChange={handleSelectionChange}
                className="max-w-xs bg-white dark:bg-gray-900/30"
                labelPlacement="outside-left"
                radius="sm"
                classNames={{
                  trigger: "h-10 min-h-unit-10",
                  value: "text-sm",
                  base: "max-w-xs",
                }}
              >
                {(item) => (
                  <SelectItem key={item.value}>
                    {item.label}
                  </SelectItem>
                )}
              </Select>
            </div>
            <div className="flex justify-end space-x-3 mt-5">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleFilter();
                }}
                className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium bg-gray-800 hover:bg-black text-white dark:bg-gray-100 dark:text-black dark:hover:bg-gray-200 transition-colors"
              >
                Filter
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </>
  );
};

export default FilteringUsersPopup;
