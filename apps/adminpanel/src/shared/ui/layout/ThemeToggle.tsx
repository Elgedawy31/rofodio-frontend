import { Sun, Moon } from 'lucide-react';

interface ThemeToggleProps {
  currentTheme: string;
  changeCurrentTheme: () => void;
}

export default function ThemeToggle({ currentTheme, changeCurrentTheme }: ThemeToggleProps) {
  const toggleTheme = () => {
    changeCurrentTheme();
  };

  return (
    <button
      onClick={toggleTheme}
      className="flex items-center justify-center bg-transparent border-0 outline-none focus:outline-none focus:border-0"
      aria-label={`Switch to ${currentTheme === 'light' ? 'dark' : 'light'} mode`}>
      {currentTheme === 'dark' ? (
        <Sun size={22} className="text-gray-500/80 dark:text-gray-300/80" />
      ) : (
        <Moon size={22} className="text-gray-500/80 dark:text-gray-300/80" />
      )}
    </button>
  );
}
