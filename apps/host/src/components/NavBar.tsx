import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useLocation } from "react-router-dom";

import Notifications from "@rofodio/ui/dropdown-notification";
import UserMenu from "@rofodio/ui/dropdown-profile";
import ThemeToggle from "@rofodio/ui/theme-toggle";
import { updateNotificationById } from "@rofodio/store/notification-slice";
import socket from "@rofodio/utils/socket-service";
import {
  signOut,
} from "@rofodio/store/auth-slice";
import { useThemeProvider } from "@/context/ThemeContext";
import { useSelector } from "react-redux";


interface NavBarProps {
  sidebarOpen: boolean;
  setSidebarOpen: React.Dispatch<React.SetStateAction<boolean>>;
  variant?: string;
  hideSidebar: boolean;
}

function NavBar({
  sidebarOpen,
  setSidebarOpen,
  variant = "default",
  hideSidebar
}: NavBarProps) {


  const { currentTheme, changeCurrentTheme } = useThemeProvider();
  const { user: emailUser } = useSelector((state: any) => state.emailAuth);


  const [showGoogleToolTip, setShowGoogleToolTip] = useState(false);
  const [showEmailTooltip, setShowEmailTooltip] = useState(false);
  const [accounts, setAccounts] = useState([]);
  const navigate = useNavigate();
  const location = useLocation();


  useEffect(() => {
    const handleAccountsChange = () => {
      const storedAccounts = JSON.parse(
        localStorage.getItem("googleAccounts") || "[]"
      );
      setAccounts(storedAccounts);
    };

    handleAccountsChange();
    window.addEventListener("storage", handleAccountsChange);
    window.addEventListener("googleAccountsUpdated", handleAccountsChange);

    return () => {
      window.removeEventListener("storage", handleAccountsChange);
      window.removeEventListener("googleAccountsUpdated", handleAccountsChange);
    };
  }, []);

  return (
    <header
      className={`sticky top-0 before:absolute before:inset-0 before:backdrop-blur-md max-lg:before:bg-[#FAFAFA] dark:max-lg:before:bg-gray-800/90 before:-z-10 z-30 ${variant === "v2" || variant === "v3"
        ? "before:bg-[#FAFAFA] after:absolute after:h-px after:inset-x-0 after:top-full after:bg-[#FAFAFA] dark:after:bg-gray-700/60 after:-z-10"
        : "max-lg:shadow-sm lg:before:bg-[#FAFAFA] dark:lg:before:bg-gray-900/90"
        } ${variant === "v2" ? "dark:before:bg-gray-800" : ""} ${variant === "v3" ? "dark:before:bg-gray-900" : ""
        }`}
    >

      <div
        className={`px-4 sm:px-6 lg:px-8 flex items-center ${hideSidebar ? "justify-end" : "justify-between"} lg:justify-end h-16 ${variant === "v2" || variant === "v3"
          ? ""
          : "lg:border-b border-gray-200 dark:border-gray-700/60"
          }`}
      >
        {hideSidebar ? null : (
          <div className="flex">
            {/* Hamburger button */}
            <button
              className="text-gray-500 hover:text-gray-600 dark:hover:text-gray-400 lg:hidden"
              aria-controls="sidebar"
              aria-expanded={sidebarOpen}
              onClick={(e) => {
                e.stopPropagation();
                setSidebarOpen(!sidebarOpen);
              }}
            >
              <span className="sr-only">Open sidebar</span>
              <svg
                className="w-7 h-7 fill-current"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <rect x="4" y="5" width="16" height="2" />
                <rect x="4" y="11" width="16" height="2" />
                <rect x="4" y="17" width="16" height="2" />
              </svg>
            </button>
          </div>
        )}

        {/* Header: Right side */}
        <div className="flex items-center space-x-3">
          <div
            className={`relative w-8 h-8 flex items-center justify-center hover:bg-gray-100 lg:hover:bg-gray-200 dark:hover:bg-gray-700/50 dark:lg:hover:bg-gray-800 rounded-full ml-3 ${accounts.length === 0 && "cursor-pointer"
              }`}
            onClick={() => {
              if (accounts.length === 0) {
                navigate("/teamApp/profile");
              }
            }}
            onMouseEnter={() =>
              accounts.length === 0 && setShowGoogleToolTip(true)
            }
            onMouseLeave={() => setShowGoogleToolTip(false)}
          >
            <span className="sr-only">Google Accounts</span>
            <svg
              className={`fill-current ${accounts.length === 0
                ? "text-red-500/80 dark:text-red-400/80"
                : "text-green-500/80 dark:text-green-400/80"
                }`}
              width={16}
              height={16}
              viewBox="0 0 16 16"
              xmlns="http://www.w3.org/2000/svg"
            >
              <text
                x="0"
                y="15"
                fontFamily="Arial, sans-serif"
                fontSize="20"
                fontWeight={600}
                fill="currentColor"
              >
                G
              </text>
            </svg>
            {accounts.length > 0 && (
              <span className="absolute -top-1 -right-1 bg-green-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
                {accounts.length}
              </span>
            )}
            {showGoogleToolTip && (
              <div className="absolute w-48 -bottom-14 -left-3 mb-2 px-2 py-1 text-xs text-white bg-gray-700 rounded shadow-lg">
                There is an issue, please login again
              </div>
            )}
          </div>

          {/* sys email */}
          <div
            className={`relative w-8 h-8 flex items-center justify-center hover:bg-gray-100 lg:hover:bg-gray-200 dark:hover:bg-gray-700/50 dark:lg:hover:bg-gray-800 rounded-full ml-3 ${!emailUser && "cursor-pointer"
              }`}
            onClick={() => {
              if (!emailUser) {
                if (location.pathname.includes("/communication")) {
                  navigate("/email");
                } else {
                  navigate("/email");
                }
              }
            }}
            onMouseEnter={() => !emailUser && setShowEmailTooltip(true)}
            onMouseLeave={() => setShowEmailTooltip(false)}
          >
            <span className="sr-only">Email Accounts</span>
            <svg
              className={`fill-current ${!emailUser
                ? "text-red-500/80 dark:text-red-400/80"
                : "text-green-500/80 dark:text-green-400/80"
                }`}
              width={16}
              height={16}
              viewBox="0 0 16 16"
              xmlns="http://www.w3.org/2000/svg"
            >
              <text
                x="0"
                y="15"
                fontFamily="Arial, sans-serif"
                fontSize="20"
                fontWeight={600}
                fill="currentColor"
              >
                D
              </text>
            </svg>
            {emailUser && (
              <span className="absolute -top-1 -right-1 bg-green-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
                1
              </span>
            )}
            {showEmailTooltip && !emailUser && (
              <div className="absolute w-48 -bottom-14 -left-3 mb-2 px-2 py-1 text-xs text-white bg-gray-700 rounded shadow-lg">
                There is an issue, please login again!
              </div>
            )}
          </div>

          <Notifications
            align="right"
            updateNotificationById={updateNotificationById}
          />
          <ThemeToggle
            currentTheme={currentTheme}
            changeCurrentTheme={changeCurrentTheme}
          />
          {/*  Divider */}
          <hr className="w-px h-6 bg-gray-200 dark:bg-gray-700/60 border-none" />
          <UserMenu align="right" signOut={signOut} socket={socket} />
        </div>
      </div>

    </header>
  );
}

export default NavBar;
