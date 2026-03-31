import React, { useState } from "react";

interface ResetUserPasswordProps {
  handlePasswordSubmit: (e: React.FormEvent) => Promise<void>;
  setPassword: React.Dispatch<React.SetStateAction<string>>;
  setPassword2: React.Dispatch<React.SetStateAction<string>>;
  password2: string;
  isLoading: boolean;
  password: string;
}

export default function ResetUserPassword({
  handlePasswordSubmit,
  setPassword,
  setPassword2,
  password2,
  isLoading,
  password
}: ResetUserPasswordProps) {
  return (
    <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg  p-6 w-[95%] mx-auto mt-4 mb-12 ">
      <h1 className="text-2xl text-gray-800 dark:text-gray-100 font-bold mb-6">
        Reset User Password
      </h1>
      {/* Form */}
      <form onSubmit={handlePasswordSubmit}>
        <div className="space-y-4">
          <div>
            <label
              className="block text-sm font-medium mb-1"
              htmlFor="passwordpb"
            >
              New Password <span className="text-red-500">*</span>
            </label>
            <input
              id="passwordpb"
              className="form-input !w-[100%]"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <div>
            <label
              className="block text-sm font-medium mb-1"
              htmlFor="password"
            >
              Confirm Password <span className="text-red-500">*</span>
            </label>
            <input
              id="passwordTwo"
              className="form-input !w-[100%]"
              type="password"
              value={password2}
              onChange={(e) => setPassword2(e.target.value)}
              required
            />
          </div>
        </div>
        <div className="flex justify-end mt-6">
          <button
            type="submit"
            className="btn bg-gray-900 text-gray-100 hover:bg-gray-800 dark:bg-gray-100 dark:text-gray-800 dark:hover:bg-white whitespace-nowrap"
            disabled={isLoading}
          >
            {isLoading ? "Resetting..." : "Reset Password"}
          </button>
        </div>
      </form>
    </div>
  );
}
