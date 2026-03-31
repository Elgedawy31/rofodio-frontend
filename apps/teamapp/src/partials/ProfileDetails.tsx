import React from "react";
import {
  User as UserIcon,
  Mail,
  Phone,
  Notebook,
  Calendar,
  Bandage,
  Plus,
} from "lucide-react";
import { Phone as PhoneInterface } from "@rofodio/types/auth";

export interface PhoneInfo {
  number?: string;
  forwardingNumber?: string;
  status?: "available" | "busy" | string;
  lastCallTime?: string;
}

export interface Department {
  _id: string;
  name: string;
}

export interface ProfileDetailsProps {
  /** data to display in “view” mode */
  user: {
    name: { first: string; last: string };
    email: string;
    phone?: PhoneInterface;
    administrator?: boolean;
    jobTitle?: string[];
    department?: string;
    createdAt?: string;
  };
  /** data to edit in “edit” mode */
  editedUser: {
    name: { first: string; last: string };
    email: string;
    number?: string;
    forwardingNumber?: string;
    jobTitle?: string[];
    department?: string;
  };
  /** true = render inputs, false = render text */
  isEditing: boolean;
  /** select options for departments */
  departments: Department[];
  /** on any input/select change */
  onInputChange: (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => void;
  /** only if you want “+ Add email” button shown */
  onAddEmail?: () => void;
  /** job-title helpers */
  jobTitles?: string[];
  currentJobTitle?: string;
  onJobTitleChange?: (val: string) => void;
  onAddJobTitle?: () => void;
  onRemoveJobTitle?: (index: number) => void;
}

const inputClass =
  "py-1 mt-1 text-lg w-full bg-transparent border-b border-gray-300 focus:border-primary-500 focus:outline-none rounded";

export default function ProfileDetails({
  user,
  editedUser,
  isEditing,
  departments,
  onInputChange,
  onAddEmail,
  jobTitles = [],
  currentJobTitle = "",
  onJobTitleChange,
  onAddJobTitle,
  onRemoveJobTitle,
}: ProfileDetailsProps) {
  const { name, email, phone, administrator, jobTitle, department, createdAt } =
    user;

  return (
    <div className="space-y-6">
      {/* Name */}
      <div className="flex items-center">
        <UserIcon className="w-6 h-6 text-gray-600 dark:text-gray-400 mr-3" />
        <div className="flex-grow">
          <span className="block text-sm font-semibold text-gray-600 dark:text-gray-400">
            Name
          </span>
          {isEditing ? (
            <div className="mt-1 flex gap-4">
              <input
                name="first"
                placeholder="First name"
                value={editedUser.name.first}
                onChange={onInputChange}
                className={inputClass + " w-1/3"}
              />
              <input
                name="last"
                placeholder="Last name"
                value={editedUser.name.last}
                onChange={onInputChange}
                className={inputClass + " w-1/3"}
              />
            </div>
          ) : (
            <span className="block text-lg font-medium text-gray-900 dark:text-white">
              {name.first} {name.last}
            </span>
          )}
        </div>
      </div>

      {/* Email */}
      <div className="flex items-center">
        <Mail className="w-6 h-6 text-gray-600 dark:text-gray-400 mr-3" />
        <div className="flex-grow">
          <span className="block text-sm font-semibold text-gray-600 dark:text-gray-400">
            Email
          </span>
          {isEditing ? (
            <input
              type="email"
              name="email"
              value={editedUser.email}
              onChange={onInputChange}
              className={inputClass}
            />
          ) : (
            <>
              <span className="block text-lg font-medium text-gray-900 dark:text-white break-words">
                {email}
              </span>
              {onAddEmail && (
                <button
                  onClick={onAddEmail}
                  className="mt-2 text-sm text-primary-500 hover:text-primary-600 flex items-center gap-1"
                >
                  <Plus size={16} /> Add Additional Email
                </button>
              )}
            </>
          )}
        </div>
      </div>

      {/* Phone */}
      <div className="flex items-start">
        <Phone className="w-6 h-6 text-gray-600 dark:text-gray-400 mr-3 mt-1" />
        <div className="flex-grow">
          <div className="flex items-center gap-2 mb-1 text-sm font-semibold text-gray-600 dark:text-gray-400">
            <span>Phone Number</span>
            <span
              className={`w-3 h-3 rounded-full ${phone?.status === "available"
                  ? "bg-green-500"
                  : phone?.status === "busy"
                    ? "bg-red-500"
                    : "bg-gray-500"
                }`}
            />
          </div>
          {isEditing ? (
            <div className="flex flex-col gap-4">
              <div>
                <label className="block text-xs mb-1">Default Number</label>
                <select
                  name="number"
                  value={editedUser.number || ""}
                  onChange={onInputChange}
                  className="form-select w-full px-3 py-2 border rounded"
                >
                  {!phone?.number && !(phone?.numbers && phone?.numbers?.length > 0) && (
                    <option className='dark:bg-gray-80' disabled>No numbers</option>
                  )}
                  {phone?.numbers && phone?.numbers?.length > 0
                    ? phone.numbers.map((n) => (
                      <option className='dark:bg-gray-80' key={n} value={n}>
                        {n}
                      </option>
                    ))
                    : phone?.number ? (
                      <option className='dark:bg-gray-80' value={phone.number}>{phone.number}</option>
                    ) : null}
                </select>
              </div>
              <div>
                <label className="block text-xs mb-1">Forwarding Number</label>
                <input
                  type="tel"
                  name="forwardingNumber"
                  value={editedUser.forwardingNumber || ""}
                  onChange={onInputChange}
                  placeholder="Forwarding"
                  className="w-full px-3 py-2 border rounded"
                />
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded">
                <span className="block text-xs text-gray-600 dark:text-gray-400">
                  Default Number
                </span>
                <span className="block text-sm font-medium text-gray-900 dark:text-white">
                  {phone?.number || "—"}
                </span>
              </div>
              <div className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded">
                <span className="block text-xs text-gray-600 dark:text-gray-400">
                  Forwarding Number
                </span>
                <span className="block text-sm font-medium text-gray-900 dark:text-white">
                  {phone?.forwardingNumber || "—"}
                </span>
              </div>
              {phone?.lastCallTime && (
                <div className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded">
                  <span className="block text-xs text-gray-600 dark:text-gray-400">
                    Last Call
                  </span>
                  <span className="block text-sm font-medium text-gray-900 dark:text-white">
                    {new Date(phone.lastCallTime).toLocaleString()}
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Role */}
      <div className="flex items-center">
        <Notebook className="w-6 h-6 text-gray-600 dark:text-gray-400 mr-3" />
        <div>
          <span className="block text-sm font-semibold text-gray-600 dark:text-gray-400">
            Role
          </span>
          <span className="block text-lg font-medium text-gray-900 dark:text-white">
            {administrator ? "Admin" : "User"}
          </span>
        </div>
      </div>

      {/* Job Titles */}
      <div className="flex items-center">
        <Plus className="w-6 h-6 text-gray-600 dark:text-gray-400 mr-3" />
        <div className="flex-grow">
          <span className="block text-sm font-semibold text-gray-600 dark:text-gray-400">
            Job Title
          </span>
          {isEditing ? (
            <>
              <div className="mt-1 flex gap-2">
                <input
                  value={currentJobTitle}
                  onChange={(e) => onJobTitleChange?.(e.target.value)}
                  onKeyPress={(e) =>
                    e.key === "Enter" && (onAddJobTitle?.(), e.preventDefault())
                  }
                  placeholder="Add job title"
                  className="py-1 px-2 border rounded w-full bg-transparent"
                />
                <button
                  type="button"
                  onClick={onAddJobTitle}
                  className="text-primary-500 hover:text-primary-600"
                >
                  <Plus size={20} />
                </button>
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                {jobTitles.map((t, i) => (
                  <div
                    key={i}
                    className="bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded-full flex items-center gap-1"
                  >
                    <span className="text-gray-800 dark:text-gray-200">
                      {t}
                    </span>
                    <button
                      onClick={() => onRemoveJobTitle?.(i)}
                      className="text-red-500"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="mt-1 flex flex-wrap gap-2">
              {jobTitle?.length
                ? jobTitle.map((t, i) => (
                  <span
                    key={i}
                    className="bg-gray-100 dark:bg-gray-700 px-3 py-1 rounded-full text-gray-800 dark:text-gray-200"
                  >
                    {t}
                  </span>
                ))
                : "—"}
            </div>
          )}
        </div>
      </div>

      {/* Department */}
      <div className="flex items-center">
        <Bandage className="w-6 h-6 text-gray-600 dark:text-gray-400 mr-3" />
        <div className="flex-grow">
          <span className="block text-sm font-semibold text-gray-600 dark:text-gray-400">
            Department
          </span>
          {isEditing ? (
            <select
              name="department"
              value={editedUser.department || ""}
              onChange={onInputChange}
              className="form-select w-full mt-1 px-3 py-2 border rounded"
            >
              <option className='dark:bg-gray-80' value="">Select department</option>
              {departments.map((d) => (
                <option className='dark:bg-gray-80' key={d._id} value={d._id}>
                  {d.name}
                </option>
              ))}
            </select>
          ) : (
            <span className="block text-lg font-medium text-gray-900 dark:text-white">
              {department || "—"}
            </span>
          )}
        </div>
      </div>

      {/* Join Date */}
      <div className="flex items-center">
        <Calendar className="w-6 h-6 text-gray-600 dark:text-gray-400 mr-3" />
        <div>
          <span className="block text-sm font-semibold text-gray-600 dark:text-gray-400">
            Join Date
          </span>
          <span className="block text-lg font-medium text-gray-900 dark:text-white">
            {createdAt ? new Date(createdAt).toLocaleDateString() : "—"}
          </span>
        </div>
      </div>
    </div>
  );
}