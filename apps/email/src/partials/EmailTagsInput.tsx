import React from "react";

interface EmailTagsInputProps {
  value: string[];
  onChange: (emails: string[]) => void;
  error?: string;
  hasGoogleAccounts?: boolean;
}

const EmailTagsInput: React.FC<EmailTagsInputProps> = ({
  value,
  onChange,
  error,
  hasGoogleAccounts = true,
}) => {
  const [inputValue, setInputValue] = React.useState("");

  const removeEmail = (emailToRemove: string): void => {
    if (!hasGoogleAccounts) return;
    onChange(value.filter((email) => email !== emailToRemove));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>): void => {
    if (!hasGoogleAccounts) return;
    if (["Enter", "Space", "Tab", ","].includes(e.key)) {
      e.preventDefault();
      const email = inputValue.trim();
      if (email && !value.includes(email)) {
        onChange([...value, email]);
        setInputValue("");
      }
    }
  };

  return (
    <div>
      <label className="block text-sm font-medium mb-1" htmlFor="email-tags">
        Additional Emails
      </label>
      <div className="flex flex-wrap gap-2 mb-2">
        {value.map((email, index) => (
          <span
            key={index}
            className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"
          >
            {email}
            <button
              type="button"
              onClick={() => removeEmail(email)}
              className="ml-2 text-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-300"
            >
              ×
            </button>
          </span>
        ))}
      </div>
      <input
        id="email-tags"
        type="email"
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        onKeyDown={handleKeyDown}
        className={`form-input w-full ${error ? "border-red-500" : ""}`}
        placeholder={
          !hasGoogleAccounts
            ? "Google Sign-in required"
            : "Type email and press Enter or Space"
        }
        disabled={!hasGoogleAccounts}
      />
      {error && (
        <p className="mt-1 text-sm text-red-600 dark:text-red-400">{error}</p>
      )}
    </div>
  );
};

export default EmailTagsInput;
