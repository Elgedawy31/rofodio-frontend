import React from "react";
import { useThemeProvider } from 'host/theme-context';
export default function ThemeToggle(): React.ReactElement {
  const { currentTheme, changeCurrentTheme } = useThemeProvider();

  return (
    <div>
      <input
        type="checkbox"
        name="light-switch"
        id="light-switch"
        className="light-switch sr-only"
        checked={currentTheme === "light"}
        onChange={() => changeCurrentTheme(currentTheme === "light" ? "dark" : "light")}
      />
      <label
        className="flex items-center justify-center cursor-pointer w-8 h-8 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
        htmlFor="light-switch"
      >
        {/* Sun icon */}
        <svg
          className="w-5 h-5 dark:hidden text-gray-500 dark:text-gray-300 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white transition-colors"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"
          />
        </svg>
        {/* Moon icon */}
        <svg
          className="w-5 h-5 hidden dark:block text-gray-500 dark:text-gray-300 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white transition-colors"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
          />
        </svg>
        <span className="sr-only">Switch to light / dark mode</span>
      </label>
    </div>
  );
}
