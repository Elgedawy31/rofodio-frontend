import React from "react";
import { UseFormRegister } from "react-hook-form";
import { FormValues } from "./types";

interface ContactBasicInfoProps {
  register: UseFormRegister<FormValues>;
  errors: any;
}

const ContactBasicInfo: React.FC<ContactBasicInfoProps> = ({
  register,
  errors,
}) => {
  return (
    <div className="grid grid-cols-2 gap-4">
      <div>
        <label className="block text-gray-500 dark:text-gray-300 text-lg font-semibold">
          First Name
        </label>
        <input
          type="text"
          {...register("firstName")}
          className={`w-full border ${errors.firstName
            ? "border-red-500"
            : "border-gray-300 dark:border-gray-600"
            } rounded-lg px-3 py-2 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white `}
          placeholder="First Name"
        />
        {errors.firstName && (
          <p className="text-red-500 text-sm mt-1">
            {errors.firstName.message}
          </p>
        )}
      </div>
      <div>
        <label className="block text-gray-500 dark:text-gray-300 text-lg font-semibold">
          Last Name
        </label>
        <input
          type="text"
          {...register("lastName")}
          className={`w-full border ${errors.lastName
            ? "border-red-500"
            : "border-gray-300 dark:border-gray-600"
            } rounded-lg px-3 py-2 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white `}
          placeholder="Last Name"
        />
        {errors.lastName && (
          <p className="text-red-500 text-sm mt-1">
            {errors.lastName.message}
          </p>
        )}
      </div>
    </div>
  );
};

export default ContactBasicInfo;
