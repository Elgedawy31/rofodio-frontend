import React from 'react';
import UserMenu from '../UserMenu';
import ThemeToggle from './ThemeToggle';
import { useTheme } from '@/shared/hooks/useTheme';

// import Notifications from '@rofodio/ui/dropdown-notification';

interface NavBarProps {
  sidebarOpen: boolean;
  setSidebarOpen: React.Dispatch<React.SetStateAction<boolean>>;
  variant?: string;
}

function NavBar({ sidebarOpen, setSidebarOpen, variant = 'default' }: NavBarProps) {
  const { theme: currentTheme, toggleTheme } = useTheme();

  return (
    <header
      className={`sticky top-0 before:absolute before:inset-0 before:backdrop-blur-md max-lg:before:bg-[#FAFAFA] dark:max-lg:before:bg-gray-800/90 before:-z-10 z-30 ${
        variant === 'v2' || variant === 'v3'
          ? 'before:bg-[#FAFAFA] after:absolute after:h-px after:inset-x-0 after:top-full after:bg-[#FAFAFA] dark:after:bg-gray-700/60 after:-z-10'
          : 'max-lg:shadow-sm lg:before:bg-[#FAFAFA] dark:lg:before:bg-gray-900/90'
      } ${variant === 'v2' ? 'dark:before:bg-gray-800' : ''}
        ${variant === 'v3' ? 'dark:before:bg-gray-900' : ''}`}>
      <div
        className={`px-4 sm:px-6 lg:px-8 flex items-center justify-between lg:justify-end h-16 ${
          variant === 'v2' || variant === 'v3' ? '' : 'lg:border-b border-gray-200 dark:border-gray-700/60'
        }`}>
        <div className="flex">
          {/* Hamburger button */}
          <button
            className="text-gray-500 hover:text-gray-600 dark:hover:text-gray-400 lg:hidden bg-white dark:bg-gray-800 rounded-full p-2 transition duration-150 ease-in-out"
            aria-controls="sidebar"
            aria-expanded={sidebarOpen}
            onClick={e => {
              e.stopPropagation();
              setSidebarOpen(!sidebarOpen);
            }}>
            <span className="sr-only">Open sidebar</span>
            <svg className="w-7 h-7 fill-current" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <rect x="4" y="5" width="16" height="2" />
              <rect x="4" y="11" width="16" height="2" />
              <rect x="4" y="17" width="16" height="2" />
            </svg>
          </button>
        </div>
        {/* Header: Right side */}
        <div className="flex items-center space-x-3">
          {/* <Notifications align="right" updateNotificationById={updateNotificationById} /> */}
          <ThemeToggle currentTheme={currentTheme} changeCurrentTheme={toggleTheme} />
          {/*  Divider */}
          <hr className="w-px h-6 bg-gray-200 dark:bg-gray-700/60 border-none" />
          <UserMenu align="right" />
        </div>
      </div>
    </header>
  );
}

export default NavBar;
