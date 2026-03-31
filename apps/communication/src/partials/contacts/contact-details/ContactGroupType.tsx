import React from "react";
import { UseFormRegister, FieldErrors } from "react-hook-form";
import { FormValues, groupTypeOptions } from "./types";

interface ContactGroupTypeProps {
  register: UseFormRegister<FormValues>;
  errors: FieldErrors<FormValues>;
}

const ContactGroupType: React.FC<ContactGroupTypeProps> = ({ register, errors }) => {
  return (
    <div className="mb-4">
      <label className="block text-gray-500 dark:text-gray-300 text-lg font-semibold mb-2">
        Group Type
      </label>
      <select
        {...register("groupType")}
        className={`w-full border ${errors.groupType
          ? "border-red-500"
          : "border-gray-300 dark:border-gray-600"
          } rounded-lg px-3 py-2 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white`}
      >
        <option className='dark:bg-gray-800' value="">Select a group type</option>
        {groupTypeOptions.map((groupType) => (
          <option className='dark:bg-gray-800' key={groupType} value={groupType}>
            {groupType}
          </option>
        ))}
      </select>
      {errors.groupType && (
        <p className="text-red-500 text-sm mt-1">{errors.groupType.message}</p>
      )}
    </div>
  );
};

export default ContactGroupType;
