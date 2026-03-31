import React from "react";
import { User } from "lucide-react";
import moment from "moment";
import { UseFormRegister } from "react-hook-form";
import { FormValues } from "./types";

interface ContactPersonalInfoProps {
  register: UseFormRegister<FormValues>;
  errors: any;
  createdAt?: string;
  updatedAt?: string;
  onDeleteClick: () => void;
}

const ContactPersonalInfo: React.FC<ContactPersonalInfoProps> = ({
  register,
  errors,
  createdAt,
  updatedAt,
  onDeleteClick,
}) => {
  return (
    <div className="flex items-center justify-between">
      <h3 className="font-semibold text-xl flex items-center gap-3">
        <User /> Personal Information
      </h3>
      <div className="flex items-center gap-2">
        <div className="flex flex-col items-end">
          {createdAt && (
            <span className="text-gray-500 dark:text-gray-300 text-sm">
              Added on {moment(createdAt).format("MMM DD, YYYY h:mm A")}
            </span>
          )}
          {updatedAt && (
            <span className="text-gray-500 dark:text-gray-300 text-sm">
              Updated on {moment(updatedAt).format("MMM DD, YYYY h:mm A")}
            </span>
          )}
        </div>
        <button
          className="px-4 py-2 bg-red-700 text-white rounded-full hover:bg-red-600 flex gap-2 items-center"
          onClick={onDeleteClick}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M3 6h18"></path>
            <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path>
            <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path>
          </svg>
          Delete
        </button>
      </div>
    </div>
  );
};

export default ContactPersonalInfo;
