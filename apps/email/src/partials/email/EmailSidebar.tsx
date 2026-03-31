import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Inbox,
  SendHorizonal,
  Trash2,
  AlertCircle,
  Archive,
  ChevronDown,
  Tag,
  X,
  Plus,
  UserPlus,
  ChevronLeft,
  SendHorizontal
} from "lucide-react";
import { useDispatch, useSelector } from "react-redux";

import { setBox, getBoxs, newBox, deleteBox } from "@rofodio/store/email-slice";
import DeleteConfirmation from "./DeleteConfirmation";
import { AppDispatch, RootState } from "../../store/Store";
import showToast from "@rofodio/utils/show-toast";

interface EmailSidebarProps {
  emailSidebarOpen: boolean;
  setEmailSidebarOpen: (open: boolean) => void;
}

interface DeleteModalState {
  isOpen: boolean;
  folder: string | null;
}

interface MenuItemProps {
  icon: React.ElementType;
  label: string;
  count?: number;
  isActive: boolean;
  onClick: () => void;
}

const EmailSidebar: React.FC<EmailSidebarProps> = ({ setEmailSidebarOpen }) => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const [isLessExpanded, setIsLessExpanded] = useState<boolean>(false);
  const [emailSidebarExpanded, setEmailSidebarExpanded] =
    useState<boolean>(true);
  const [isNewFolderOpen, setIsNewFolderOpen] = useState<boolean>(false);
  const [newFolderName, setNewFolderName] = useState<string>("");
  const [deleteModal, setDeleteModal] = useState<DeleteModalState>({
    isOpen: false,
    folder: null,
  });

  const box = useSelector((state: RootState) => state.email.box);
  const unseenMessages = useSelector(
    (state: RootState) => state.email.unseenMessages
  );
  const boxes = useSelector((state: RootState) => state.email.boxes);
  const location = useLocation();
  const { user: currentUser } = useSelector((state: RootState) => state.auth);

  useEffect(() => {
    dispatch(getBoxs());
  }, [dispatch]);

  const handleItemClick = async (boxType: string) => {
    dispatch(setBox(boxType));
    // Update current folder in localStorage
    const userDataString = localStorage.getItem('userData');
    if (userDataString) {
      const userData = JSON.parse(userDataString);
      localStorage.setItem('userData', JSON.stringify({
        ...userData,
        currentFolder: boxType
      }));
    }
    navigate("/email");
  };

  const handleCreateFolder = async () => {
    try {
      await dispatch(newBox(newFolderName)).unwrap();
      setNewFolderName("");
      setIsNewFolderOpen(false);
      dispatch(getBoxs());
    } catch (error) {
      showToast("Error creating folder. Please try again.","error");
    }
  };

  const MenuItem: React.FC<MenuItemProps> = ({
    icon: Icon,
    label,
    count,
    isActive,
    onClick,
  }) => (
    <li
      className={`pl-4 pr-3 py-2 rounded-lg mb-0.5 last:mb-0 bg-[linear-gradient(135deg,var(--tw-gradient-stops))] ${isActive
        ? "from-primary-500/[0.12] dark:from-primary-500/[0.24] to-primary-500/[0.04]"
        : ""
        }`}
    >
      <button
        onClick={onClick}
        className={`block text-gray-800 dark:text-gray-100 truncate transition duration-150 ${isActive ? "" : "hover:text-gray-900 dark:hover:text-white"
          } w-full`}
      >
        <div className="flex items-center justify-between">
          <div className="grow flex items-center">
            <Icon
              size={18}
              className={`shrink-0 ${isActive
                ? "text-primary-500"
                : "text-gray-400 dark:text-gray-500"
                }`}
            />
            <span
              className={`text-sm font-medium ml-4 ${!emailSidebarExpanded ? "hidden" : ""
                }`}
              data-email-sidebar-label="true"
            >
              {label}
            </span>
          </div>
          {count !== undefined && count > 0 && (
            <div
              className={`min-w-[20px] h-5 inline-flex items-center justify-center font-medium bg-primary-500 text-white text-xs rounded-full px-1.5 ${
                !emailSidebarExpanded ? "ml-0" : "ml-2"
              }`}
            >
              {count}
            </div>
          )}
        </div>
      </button>
    </li>
  );

  return (
    <div
      className={`min-w-fit 
      ${emailSidebarExpanded ? "w-72" : "w-20"}
      `}
    >
      {/* Sidebar */}
      <div
        className={`flex flex-col lg:static lg:left-auto lg:top-auto lg:translate-x-0  
                overflow-y-scroll lg:overflow-y-auto no-scrollbar 
                ${emailSidebarExpanded ? "w-72 lg:w-72" : "w-20 lg:w-20"}
                 shrink-0 
                dark:bg-gray-900 p-4 transition-all duration-200 ease-in-out
                border-l border-gray-200 dark:border-gray-700 
                `}
        style={{ height: "calc(100vh - 65px)" }}
      >
        {/* Sidebar header */}
        <div className="flex items-center justify-between pb-4 border-b border-gray-200 dark:border-gray-700">
          <div className={`${!emailSidebarExpanded ? "p-0" : "px-4"}`}>
            <button
              onClick={() => navigate("newEmail")}
              className="w-full bg-primary-500 hover:bg-primary-600 text-white px-4 py-2 rounded-lg flex items-center justify-center space-x-2 transition-all duration-200"
            >
              <span className={`${!emailSidebarExpanded ? "hidden" : ""}`}>
                New Email
              </span>
              <SendHorizonal
                className={`w-4 h-4 ${!emailSidebarExpanded ? "mx-auto" : ""}`}
              />
            </button>
          </div>
          <button
            onClick={() => setEmailSidebarOpen(false)}
            className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 hidden"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="flex flex-col flex-1 min-h-0">
          {" "}
          {/* Navigation */}
          <div className="flex-1">
            <ul className="mt-3">
              <MenuItem
                icon={Inbox}
                label="Inbox"
                count={unseenMessages}
                isActive={box === "INBOX"}
                onClick={() => handleItemClick("INBOX")}
              />
              <MenuItem
                icon={SendHorizontal}
                label="Sent"
                isActive={box === "INBOX.Sent"}
                onClick={() => handleItemClick("INBOX.Sent")}
              />
              <MenuItem
                icon={Trash2}
                label="Trash"
                isActive={box === "INBOX.Trash"}
                onClick={() => handleItemClick("INBOX.Trash")}
              />
              <MenuItem
                icon={AlertCircle}
                label="Junk"
                isActive={box === "INBOX.Junk"}
                onClick={() => handleItemClick("INBOX.Junk")}
              />
              <MenuItem
                icon={Archive}
                label="Archive"
                isActive={box === "INBOX.Archive"}
                onClick={() => handleItemClick("INBOX.Archive")}
              />
              {currentUser?.isWorkspaceAdmin && (
                <>
                  {/* <MenuItem
                    icon={Users}
                    label="Dashboard"
                    isActive={location.pathname.includes("/admin")}
                    onClick={() => navigate("admin")}
                  /> */}
                  <MenuItem
                    icon={UserPlus}
                    label="Users Emails"
                    isActive={location.pathname.includes("/admin/accounts")}
                    onClick={() => {
                      dispatch(setBox(""));
                      navigate("admin/accounts");
                    }}
                  />
                  {/* <MenuItem
                    icon={UserPlus}
                    label="Additional Email"
                    isActive={location.pathname.includes("/admin/new")}
                    onClick={() => {
                      dispatch(setBox(""));
                      navigate("admin/new");
                    }}
                  /> */}
                </>
              )}
              {/* Custom folders section */}
              <li className="mt-4">
                <button
                  onClick={() => setIsLessExpanded(!isLessExpanded)}
                  className="w-full flex items-center px-4 py-2 text-gray-800 dark:text-gray-100"
                >
                  <ChevronDown
                    size={18}
                    className={`shrink-0 text-gray-400 dark:text-gray-500 transform transition-transform duration-300 ${isLessExpanded ? "rotate-180" : ""
                      }`}
                  />
                  <span
                    className={`text-sm font-medium ml-4 ${!emailSidebarExpanded ? "hidden" : ""
                      }`}
                  >
                    Less
                  </span>
                </button>

                <div className={`${!isLessExpanded && "hidden"}`}>
                  <button
                    onClick={() => setIsNewFolderOpen(true)}
                    className="w-full flex items-center justify-between px-4 py-2 text-gray-800 dark:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    <span
                      className={`text-sm font-medium ${!emailSidebarExpanded ? "hidden" : ""
                        }`}
                    >
                      New Folder
                    </span>
                    <Plus size={18} className="text-primary-500" />
                  </button>

                  {/* Custom Folders List */}
                  <ul className="mt-1">
                    {boxes &&
                      boxes.length > 0 &&
                      boxes
                        .filter(
                          (customBox: string) =>
                            customBox &&
                            ![
                              "INBOX",
                              "INBOX.Trash",
                              "INBOX.Junk",
                              "INBOX.Sent",
                              "INBOX.Archive",
                            ].includes(customBox)
                        )
                        .map((customBox: string) => (
                          <li
                            key={customBox}
                            className={`pl-4 pr-3 py-2 rounded-lg mb-0.5 last:mb-0 bg-[linear-gradient(135deg,var(--tw-gradient-stops))] group ${box === customBox
                              ? "from-primary-500/[0.12] dark:from-primary-500/[0.24] to-primary-500/[0.04]"
                              : ""
                              }`}
                          >
                            <div className="flex items-center justify-between cursor-pointer"
                              onClick={() => handleItemClick(customBox)}
                            >
                              <button
                                className={`flex items-center text-gray-800 dark:text-gray-100 truncate transition duration-150 ${box === customBox
                                  ? ""
                                  : "hover:text-gray-900 dark:hover:text-white"
                                  }`}
                              >
                                <Tag
                                  size={18}
                                  className={`shrink-0 ${box === customBox
                                    ? "text-primary-500"
                                    : "text-gray-400 dark:text-gray-500"
                                    }`}
                                />
                                <span
                                  className={`text-sm font-medium ml-4 ${!emailSidebarExpanded ? "hidden" : ""
                                    }`}
                                  data-email-sidebar-label="true"
                                >
                                  {customBox.replace("INBOX.", "")}
                                </span>
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setDeleteModal({
                                    isOpen: true,
                                    folder: customBox,
                                  });
                                }}
                                className={`opacity-0 group-hover:opacity-100 p-2 text-gray-400 hover:text-red-500 transition-opacity duration-200 ${!emailSidebarExpanded ? "hidden" : ""
                                  }`}
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </li>
                        ))}
                  </ul>
                </div>
              </li>
            </ul>
          </div>
          {/* Expand / collapse button */}
          <div className="border-t border-gray-200 dark:border-gray-700">
            <button
              onClick={() => setEmailSidebarExpanded(!emailSidebarExpanded)}
              className="flex items-center justify-center w-full py-4 text-gray-400 hover:text-gray-500 dark:text-gray-500 dark:hover:text-gray-400"
            >
              <ChevronLeft
                className={`w-6 h-6 transition-transform duration-200 ${emailSidebarExpanded ? "" : "transform rotate-180"
                  }`}
              />
            </button>
          </div>
        </div>
      </div>
      {isNewFolderOpen && (
        <div className="fixed inset-0 bg-gray-900/50 z-50 flex items-center justify-center">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-sm p-4">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                Create New Folder
              </h2>
              <button
                onClick={() => setIsNewFolderOpen(false)}
                className="text-gray-400 hover:text-gray-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <input
              type="text"
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              placeholder="Folder name"
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-gray-900"
            />
            <div className="mt-4 flex justify-end space-x-2">
              <button
                onClick={() => setIsNewFolderOpen(false)}
                className="px-4 py-2 text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700 rounded-md"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateFolder}
                className="px-4 py-2 bg-primary-500 text-white rounded-md hover:bg-primary-600 disabled:opacity-50"
                disabled={!newFolderName.trim()}
              >
                Create
              </button>
            </div>
          </div>
        </div>
      )}
      <DeleteConfirmation
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, folder: null })}
        onConfirm={() => {
          if (deleteModal.folder) {
            dispatch(deleteBox(deleteModal.folder));
            setDeleteModal({ isOpen: false, folder: null });
            dispatch(getBoxs());
          }
        }}
        folderName={
          deleteModal.folder ? deleteModal.folder.replace("INBOX.", "") : ""
        }
      />
    </div>
  );
};

export default EmailSidebar;
