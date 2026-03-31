import React, { useState } from 'react';
import { Button } from '@heroui/react';
import { ChevronLeft, Globe, Copy, Eye, EyeOff } from 'lucide-react';

interface PasswordViewProps {
  siteName?: string;
  url?: string;
  username?: string;
  password?: string;
  onBack?: () => void;
  onDelete?: () => void;
  onCancel?: () => void;
}

const PasswordView: React.FC<PasswordViewProps> = ({
  siteName = 'Coursera',
  url = 'www.coursera.com',
  username = 'ali alfaqi',
  password = 'xxxxxxxxxxx',
  onBack,
  onDelete,
  onCancel,
}) => {
  const [showPassword, setShowPassword] = useState(false);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    // You could add a toast notification here
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md w-full max-w-md mx-auto">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center">
          <button
            onClick={onBack}
            className="mr-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
          >
            <ChevronLeft size={20} />
          </button>
          <h2 className="text-lg font-medium text-gray-900 dark:text-white">{siteName}</h2>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        {/* Website URL */}
        <div className="mb-6">
          <div className="flex items-center mb-1">
            <Globe size={16} className="text-gray-500 dark:text-gray-400 mr-2" />
            <span className="text-sm text-gray-500 dark:text-gray-400">www.coursera.or</span>
          </div>
        </div>

        {/* Username */}
        <div className="mb-6">
          <label className="block text-sm text-gray-500 dark:text-gray-400 mb-1">user name</label>
          <div className="flex items-center justify-between border border-gray-200 dark:border-gray-700 rounded p-2 bg-white dark:bg-gray-700">
            <input
              type="text"
              value={username}
              readOnly
              className="w-full border-none focus:outline-none text-gray-700 dark:text-white bg-transparent"
            />
            <button
              onClick={() => copyToClipboard(username)}
              className="text-gray-400 hover:text-gray-600 dark:text-gray-300 dark:hover:text-gray-100 p-1"
            >
              <Copy size={16} />
            </button>
          </div>
        </div>

        {/* Password */}
        <div className="mb-8">
          <label className="block text-sm text-gray-500 dark:text-gray-400 mb-1">
            Enter Your password
          </label>
          <div className="flex items-center justify-between border border-gray-200 dark:border-gray-700 rounded p-2 bg-white dark:bg-gray-700">
            <input
              type={showPassword ? 'text' : 'password'}
              value={showPassword ? password : '••••••••••••••'}
              readOnly
              className="w-full border-none focus:outline-none text-gray-700 dark:text-white bg-transparent"
            />
            <div className="flex">
              <button
                onClick={() => setShowPassword(!showPassword)}
                className="text-gray-400 hover:text-gray-600 dark:text-gray-300 dark:hover:text-gray-100 p-1"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
              <button
                onClick={() => copyToClipboard(password)}
                className="text-gray-400 hover:text-gray-600 dark:text-gray-300 dark:hover:text-gray-100 p-1"
              >
                <Copy size={16} />
              </button>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-between">
          <Button
            onClick={onCancel}
            className="text-primary-700 hover:text-primary-800 dark:text-primary-400 dark:hover:text-primary-300 bg-transparent"
          >
            Cancel
          </Button>
          <Button onClick={onDelete} className="text-red-500 hover:text-red-700 bg-transparent">
            Delete
          </Button>
        </div>
      </div>
    </div>
  );
};

export default PasswordView;
