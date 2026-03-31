import React, { useRef, useEffect, useState } from "react";
import Transition from "@rofodio/ui/transition";
import { useDispatch, useSelector } from "react-redux";
import { Select, SelectItem, Selection } from "@heroui/react";
import { getAllJobTitles, getFilteredUsers } from "@rofodio/store/auth-slice";
import { AppDispatch } from "@/store/Store";

interface JobTitle {
  label: string;
  value: string;
}

interface RootState {
  auth: {
    jobTitles: {
      jobTitles?: string[];
    };
  };
}

interface FilteringUsersPopupProps {
  modalOpen: boolean;
  setModalOpen: (isOpen: boolean) => void;
  getAllJobTitles?: typeof getAllJobTitles;
  getFilteredUsers?: typeof getFilteredUsers;
}

const FilteringUsersPopup: React.FC<FilteringUsersPopupProps> = ({
  modalOpen,
  setModalOpen,
}) => {
  const modalContent = useRef<HTMLDivElement>(null);
  const dispatch = useDispatch<AppDispatch>();

  // close on click outside
  useEffect(() => {
    const clickHandler = ({ target }: MouseEvent) => {
      if (!modalOpen || modalContent.current?.contains(target as Node)) return;
      setModalOpen(false);
    };
    document.addEventListener("click", clickHandler);
    return () => document.removeEventListener("click", clickHandler);
  });

  // close if the esc key is pressed
  useEffect(() => {
    const keyHandler = ({ keyCode }: KeyboardEvent) => {
      if (!modalOpen || keyCode !== 27) return;
      setModalOpen(false);
    };
    document.addEventListener("keydown", keyHandler);
    return () => document.removeEventListener("keydown", keyHandler);
  });

  useEffect(() => {
    dispatch(getAllJobTitles());
  }, []);

  const { jobTitles } = useSelector((state: RootState) => state.auth);

  const formattedJobTitles: JobTitle[] = [
    { label: "All", value: "" }, // Add "All" option first
    ...(jobTitles?.jobTitles?.map((title) => ({
      label: title,
      value: title,
    })) || []),
  ];

  const [selected, setSelected] = useState<string>(""); // Empty string represents "All"

  const handleSelectionChange = (selectedValue: Selection) => {
    // Convert the Set to a string value
    const value = Array.from(selectedValue)[0] || "";
    setSelected(value as string);
  };

  const handleFilter = () => {
    dispatch(getFilteredUsers({ title: selected })).then(() => {
      setModalOpen(false);
    });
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
        // id={id}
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
                placeholder="Select a job title"
                selectedKeys={new Set([selected])} // Convert string back to Set for NextUI
                onSelectionChange={handleSelectionChange}
                defaultSelectedKeys={new Set([""])} // Set default to empty string which represents "All"
                className="max-w-xs bg-white dark:bg-gray-900/30"
                labelPlacement="outside-left"
                radius="sm"
                classNames={{
                  trigger: "h-10 min-h-unit-10",
                  value: "text-sm",
                  base: "max-w-xs",
                }}
              >
                {(item: JobTitle) => (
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
