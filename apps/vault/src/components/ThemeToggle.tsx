import React from 'react';
import { Sun, Moon } from 'lucide-react';

interface ThemeToggleProps {
  currentTheme: string;
  changeCurrentTheme: (theme: string) => void;
}

export default function ThemeToggle({ currentTheme, changeCurrentTheme }: ThemeToggleProps) {
  const toggleTheme = () => {
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    changeCurrentTheme(newTheme);
  };

  return (
    <button
      onClick={toggleTheme}
      className="flex items-center justify-center w-8 h-8 hover:bg-gray-100 lg:hover:bg-gray-200 dark:hover:bg-gray-700/50 dark:lg:hover:bg-gray-800 rounded-full"
      aria-label={`Switch to ${currentTheme === 'light' ? 'dark' : 'light'} mode`}
    >
      {currentTheme === 'dark' ? (
        <Sun size={16} className="text-gray-500/80 dark:text-gray-400/80" />
      ) : (
        <Moon size={16} className="text-gray-500/80 dark:text-gray-400/80" />
      )}
    </button>
  );
}
