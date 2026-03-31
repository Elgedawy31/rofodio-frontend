import React, { useState, useRef, useEffect } from "react";
import { Search, User, LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import { logoutEmailUser } from "@rofodio/store/email-auth--slice";
import { setEmails } from "@rofodio/store/email-slice";
import { AppDispatch } from "../../store/Store";
import { Email } from "@rofodio/types/emails";
import showToast from "@rofodio/utils/show-toast";

interface RootState {
  email: {
    allEmails: Email[];
  };
}

const EmailHeader: React.FC = () => {
  const [isDropdownOpen, setIsDropdownOpen] = useState<boolean>(false);
  const [isSearchFocused, setIsSearchFocused] = useState<boolean>(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();

  const { allEmails = [] } = useSelector((state: RootState) => state.email);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsDropdownOpen(false);
      }
    };

    if (isDropdownOpen) {
      // Only add listener when dropdown is open
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isDropdownOpen]);

  const handleLogout = async (): Promise<void> => {
    try {
      await dispatch(logoutEmailUser()).unwrap();
      dispatch(setEmails([])); // Clear emails on logout
      navigate("/teamApp/profile");
    } catch (error) {
      showToast("Error logging out. Please try again .", "error");
    }
    setIsDropdownOpen(false);
  };

  const handleFilterEmails = (e: React.ChangeEvent<HTMLInputElement>): void => {
    const searchTerm = e.target.value.toLowerCase();
    const filteredEmails = allEmails.filter(
      (email) =>
        email.subject?.toLowerCase().includes(searchTerm) ||
        email.text?.toLowerCase().includes(searchTerm) ||
        email.from?.toLowerCase().includes(searchTerm)
    );
    dispatch(setEmails(filteredEmails));
  };

  return (
    <div className="px-4 sm:px-6 pt-8 w-full  mx-auto">
      <div className="sm:flex sm:justify-between sm:items-center mb-4">
        {/* Left: Title */}
        <div className="mb-4 sm:mb-0">
          <h1 className="text-2xl md:text-3xl text-slate-800 dark:text-slate-100 font-bold">
            System Emails
          </h1>
        </div>

        {/* Right: Search and User Profile */}
        <div className="flex items-center space-x-4">
          {/* Search Section */}
          <div className="relative group">
            <input
              type="text"
              placeholder="Search emails"
              onChange={handleFilterEmails}
              onFocus={() => setIsSearchFocused(true)}
              onBlur={() => setIsSearchFocused(false)}
              className="w-64 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full
                placeholder:text-slate-400 text-slate-900 dark:text-slate-100 font-medium
                pl-9 pr-4 py-2.5
                transition-all duration-200 ease-out
                focus:outline-none focus:border-slate-300
                focus:shadow-sm"
            />
            <Search
              className={`h-5 w-5 absolute left-3 top-3
                        transition-all duration-300 ease-in-out
                        ${isSearchFocused
                  ? "text-indigo-500 scale-110"
                  : "text-slate-400"
                }`}
            />
          </div>

          {/* User Profile Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="flex items-center space-x-2 p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg
              transition-all duration-300 ease-in-out transform hover:scale-105 active:scale-95"
            >
              <User className="h-5 w-5 text-slate-500 dark:text-slate-400" />
              <span className="hidden sm:inline text-sm font-medium text-slate-700 dark:text-slate-200">
                My Account
              </span>
            </button>

            {/* Dropdown Menu */}
            <div
              className={`absolute right-0 mt-2 w-48 sm:w-56 bg-white dark:bg-slate-800 rounded-lg shadow-lg 
              border border-slate-200 dark:border-slate-700 py-1 z-50 
              transition-all duration-300 ease-in-out transform origin-top
              ${isDropdownOpen
                  ? "scale-100 opacity-100"
                  : "scale-95 opacity-0 pointer-events-none"
                }`}
            >
              {/* <button
                className="w-full text-left px-4 py-2 text-sm text-slate-700 dark:text-slate-200 
                        hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center
                        transition-all duration-300 ease-in-out transform hover:translate-x-1"
                onClick={() => {
                  navigate("/email/account");
                  setIsDropdownOpen(false); // Close dropdown after clicking
                }}
              >
                <User className="h-4 w-4 mr-2" />
                Profile
              </button> */}
              <button
                className="w-full text-left px-4 py-2 text-sm text-slate-700 dark:text-slate-200 
                        hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center
                        transition-all duration-300 ease-in-out transform hover:translate-x-1"
                onClick={handleLogout}
              >
                <LogOut className="h-4 w-4 mr-2" />
                Sign out
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmailHeader;
