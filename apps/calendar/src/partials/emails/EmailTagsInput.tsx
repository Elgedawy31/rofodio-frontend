import { useState, useEffect } from "react";

interface EmailTagsInputProps {
  value: string[];
  onChange: (emails: string[]) => void;
  error?: string;
}

export interface BookingType {
  _id: string;
  name: string;
  duration?: number; // Make duration optional
  description?: string;
  bufferTimeBefore?: number;
  bufferTimeAfter?: number;
  scheduleId?: string; // Make scheduleId optional
  isActive?: boolean; // Add isActive if needed
}
const EmailTagsInput = ({ value, onChange, error }: EmailTagsInputProps) => {
  const [inputValue, setInputValue] = useState("");
  const [hasGoogleAccounts, setHasGoogleAccounts] = useState(false);

  useEffect(() => {
    const accounts = JSON.parse(localStorage.getItem("googleAccounts") || "[]");
    setHasGoogleAccounts(accounts.length > 0);

    const handleAccountsUpdate = () => {
      const updatedAccounts = JSON.parse(
        localStorage.getItem("googleAccounts") || "[]"
      );
      setHasGoogleAccounts(updatedAccounts.length > 0);
    };

    window.addEventListener("googleAccountsUpdated", handleAccountsUpdate);
    return () =>
      window.removeEventListener("googleAccountsUpdated", handleAccountsUpdate);
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>): void => {
    if (!hasGoogleAccounts) return;

    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (inputValue && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(inputValue)) {
        if (!value.includes(inputValue)) {
          onChange([...value, inputValue]);
        }
        setInputValue("");
      }
    }
  };

  const removeEmail = (emailToRemove: string): void => {
    if (!hasGoogleAccounts) return;
    onChange(value.filter((email) => email !== emailToRemove));
  };

  return (
    <div>
      <label className="block text-sm font-medium mb-1" htmlFor="email-tags">
        Additional Emails
        {!hasGoogleAccounts && (
          <span className="ml-2 text-xs text-amber-500">
            (Requires Google Sign-in)
          </span>
        )}
      </label>
      <div
        className={`form-input w-full px-2 py-3 flex flex-wrap gap-2 
                ${
                  error
                    ? "border-red-300"
                    : "border-slate-200 dark:border-slate-700"
                } 
                ${!hasGoogleAccounts ? "opacity-60 cursor-not-allowed" : ""}`}
      >
        {value.map((email, index) => (
          <span
            key={index}
            className="inline-flex items-center bg-indigo-50 dark:bg-indigo-500/25 text-indigo-500 dark:text-indigo-200 rounded px-2 py-1 text-sm"
          >
            {email}
            <button
              type="button"
              onClick={() => removeEmail(email)}
              className="ml-2 text-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-300"
              disabled={!hasGoogleAccounts}
            >
              ×
            </button>
          </span>
        ))}
        <input
          id="email-tags"
          type="email"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={
            !hasGoogleAccounts
              ? "Google Sign-in required"
              : "Type email and press Enter or Space"
          }
          className="flex-grow min-w-[200px] border-0 focus:ring-0 p-0 bg-transparent text-sm dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-500"
          disabled={!hasGoogleAccounts}
        />
      </div>
      {error && <div className="text-xs mt-1 text-red-500">{error}</div>}
    </div>
  );
};

export default EmailTagsInput;
