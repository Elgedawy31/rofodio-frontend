import React, { useState } from "react";
import { useSelector } from "react-redux";
import { User } from "@rofodio/types/auth";
import { RootState } from "@/store/Store";
import CreateUserModal from "./CreateUserModal";

interface ProfileSidebarProps {
  profileSidebarOpen: boolean;
  setProfileSidebarOpen: React.Dispatch<React.SetStateAction<boolean>>;
  displayUserHandler: (user: User) => void;
  currentDisplayedUser: User | null;
}

function ProfileSidebar({
  profileSidebarOpen,
  setProfileSidebarOpen,
  displayUserHandler,
  currentDisplayedUser,
}: ProfileSidebarProps) {
  const { users } = useSelector((state: RootState) => state.auth);
  const [showCreateUserModal, setShowCreateUserModal] = useState(false);

  return (
    <>
      <div
        id="profile-sidebar"
        className={`absolute z-20 top-0 bottom-0 w-full md:w-auto md:static md:top-auto md:bottom-auto -mr-px md:translate-x-0 transition-transform duration-200 ease-in-out ${profileSidebarOpen ? "translate-x-0" : "-translate-x-full"
          }`}
      >
        <div className="sticky top-16 bg-white dark:bg-[#151D2C] overflow-x-hidden overflow-y-auto no-scrollbar shrink-0 border-r border-gray-200 dark:border-gray-700/60 md:w-[18rem] xl:w-[20rem] h-full">
          {/* Profile group */}
          <div>
            {/* Group header */}
            <div className="sticky top-0 z-10">
              <div className="flex items-center bg-white dark:bg-[#151D2C] border-b border-gray-200 dark:border-gray-700/60 px-5 h-16">
                <div className="w-full flex items-center justify-between">
                  {/* Profile info */}
                  <div className="relative">
                    <div className="grow flex items-center truncate">
                      <div className="truncate">
                        <span className="font-semibold text-gray-800 dark:text-gray-100">
                          Global Dev.
                        </span>
                      </div>
                    </div>
                  </div>
                  {/* Add button */}
                  <button
                    className="p-1.5 shrink-0 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700/60 hover:border-gray-300 dark:hover:border-gray-600 shadow-sm ml-2"
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowCreateUserModal(true);
                    }}
                  >
                    <svg
                      className="fill-current text-primary-500"
                      width="16"
                      height="16"
                      viewBox="0 0 16 16"
                    >
                      <path d="M15 7H9V1c0-.6-.4-1-1-1S7 .4 7 1v6H1c-.6 0-1 .4-1 1s.4 1 1 1h6v6c0 .6.4 1 1 1s1-.4 1-1V9h6c.6 0 1-.4 1-1s-.4-1-1-1Z" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>

            {/* Group body */}
            <div className="px-5 py-4">
              {/* Team members */}
              <div className="mt-4">
                <div className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase mb-3">
                  Team members
                </div>
                <ul className="mb-6">
                  {users?.length
                    ? users?.map((user, i) => {
                      return (
                        <li
                          className={`rounded ${currentDisplayedUser?.id === user?.id
                            ? "bg-gray-300 dark:bg-gray-700 bg-opacity-5 "
                            : ""
                            }`}
                          key={i}
                        >
                          <button
                            className="w-full p-2 rounded"
                            onClick={() => {
                              displayUserHandler(user);
                              setProfileSidebarOpen(false);
                            }}
                          >
                            <div
                              className={`flex items-center truncate gap-2`}
                            >
                              <svg
                                className={`shrink-0 fill-current text-gray-400 dark:text-gray-500`}
                                xmlns="http://www.w3.org/2000/svg"
                                width="22"
                                height="22"
                                viewBox="2 0 16 16"
                              >
                                <path d="M8 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6zm0 7c-2.67 0-5 1.33-5 3v2h10v-2c0-1.67-2.33-3-5-3z" />
                              </svg>
                              <div className="truncate">
                                <span className="capitalize text-sm font-medium text-gray-800 dark:text-gray-100">
                                  {user?.name?.first} {user?.name?.second}{" "}
                                  {user?.name?.last}
                                </span>
                              </div>
                            </div>
                          </button>
                        </li>
                      );
                    })
                    : null}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>

      <CreateUserModal
        currentDisplayedUser={currentDisplayedUser}
        showCreateUserModal={showCreateUserModal}
        setShowCreateUserModal={setShowCreateUserModal} />
    </>
  );
}

export default ProfileSidebar;
