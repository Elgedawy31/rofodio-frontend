import React from 'react';
import { Control, Controller } from 'react-hook-form';
import { Phone } from 'lucide-react';
import { UserProfileFormData } from '../../utils/formUtils';

interface PhoneNumberFormProps {
  control: Control<UserProfileFormData>;
  isEditing: boolean;
  currentUser: any;
  errors?: any;
}

const PhoneNumberForm: React.FC<PhoneNumberFormProps> = ({
  control,
  isEditing,
  currentUser,
  errors,
}) => {
  const availableNumbers = currentUser?.phone?.numbers || [];
  const hasNumbers = availableNumbers.length > 0 || currentUser?.phone?.number;

  return (
    <div className="flex items-center">
      <Phone className="w-6 h-6 text-gray-600 dark:text-gray-400 mr-3 self-start" />
      <div className="w-full">
        <div className="flex justify-start items-center gap-3 text-sm font-semibold text-gray-600 dark:text-gray-400 mb-2">
          <span>Phone Number</span>
          <div className="flex items-center mt-1">
            <div
              className={`w-3 h-3 rounded-full mr-2 mb-1 ${
                currentUser?.phone?.status === "available"
                  ? "bg-green-500"
                  : currentUser?.phone?.status === "busy"
                  ? "bg-red-500"
                  : "bg-gray-500"
              }`}
            />
          </div>
        </div>

        {isEditing ? (
          <div className="flex flex-col gap-4 w-full">
            {/* Default Number */}
            <div>
              <label className="block text-sm text-gray-600 dark:text-gray-400 mb-1">
                Default Number
              </label>
              <Controller
                name="phone.number"
                control={control}
                render={({ field }) => (
                  <select
                    {...field}
                    className="form-select w-full px-3 py-2 text-sm font-medium bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-gray-100 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  >
                    {!hasNumbers && (
                      <option className="dark:bg-gray-800" value="" disabled>
                        No assigned numbers
                      </option>
                    )}
                    {availableNumbers.length > 0
                      ? availableNumbers.map((number: string) => (
                          <option className="dark:bg-gray-800" key={number} value={number}>
                            {number}
                          </option>
                        ))
                      : currentUser?.phone?.number && (
                          <option
                            className="dark:bg-gray-800"
                            key={currentUser.phone.number}
                            value={currentUser.phone.number}
                          >
                            {currentUser.phone.number}
                          </option>
                        )}
                  </select>
                )}
              />
              {!hasNumbers && (
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  No phone numbers assigned to this user
                </p>
              )}
            </div>

            {/* Forwarding Number */}
            <div>
              <label className="block text-sm text-gray-600 dark:text-gray-400 mb-1">
                Forwarding Number
              </label>
              <Controller
                name="phone.forwardingNumber"
                control={control}
                render={({ field }) => (
                  <input
                    {...field}
                    type="tel"
                    placeholder="+123456789"
                    className="w-full px-3 py-2 text-md font-medium text-gray-900 dark:text-white bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                )}
              />
              {errors?.phone?.forwardingNumber && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.phone.forwardingNumber.message}
                </p>
              )}
            </div>

            {/* Personal Number */}
            <div>
              <label className="block text-sm text-gray-600 dark:text-gray-400 mb-1">
                Personal Number (SMS Number)
              </label>
              <Controller
                name="phone.personal"
                control={control}
                render={({ field }) => (
                  <input
                    {...field}
                    type="tel"
                    placeholder="+123456789"
                    className="w-full px-3 py-2 text-md font-medium text-gray-900 dark:text-white bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                )}
              />
              {errors?.phone?.personal && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.phone.personal.message}
                </p>
              )}
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            <div className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
              <span className="block text-sm text-gray-600 dark:text-gray-400">
                Default Number
              </span>
              <span className="block text-sm font-medium text-gray-900 dark:text-white">
                {currentUser?.phone?.number || "None"}
              </span>
            </div>

            <div className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
              <span className="block text-sm text-gray-600 dark:text-gray-400">
                Forwarding Number
              </span>
              <span className="block text-sm font-medium text-gray-900 dark:text-white">
                {currentUser?.phone?.forwardingNumber || "None"}
              </span>
            </div>

            <div className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
              <span className="block text-sm text-gray-600 dark:text-gray-400">
                Personal Number (SMS Number)
              </span>
              <span className="block text-sm font-medium text-gray-900 dark:text-white">
                {currentUser?.phone?.personal || "None"}
              </span>
            </div>

            {currentUser?.phone?.lastCallTime && (
              <div className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                <span className="block text-sm text-gray-600 dark:text-gray-400">
                  Last Call Time
                </span>
                <span className="block text-sm font-medium text-gray-900 dark:text-white">
                  {new Date(currentUser.phone.lastCallTime).toLocaleString()}
                </span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default PhoneNumberForm;
