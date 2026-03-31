import React from "react";
import { UseFormRegister, FieldErrors } from "react-hook-form";
import { FormValues, titleOptions } from "./types";

interface ContactTitleProps {
  register: UseFormRegister<FormValues>;
  errors: FieldErrors<FormValues>;
}

const ContactTitle: React.FC<ContactTitleProps> = ({ register, errors }) => {
  return (
    <div className="mb-4">
      <label className="block text-gray-500 dark:text-gray-300 text-lg font-semibold mb-2">
        Title
      </label>
      <select
        {...register("title")}
        className={`w-full border ${errors.title
          ? "border-red-500"
          : "border-gray-300 dark:border-gray-600"
          } rounded-lg px-3 py-2 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white`}
      >
        <option className='dark:bg-gray-800' value="">Select a title</option>
        {titleOptions.map((title) => (
          <option className='dark:bg-gray-800' key={title} value={title}>
            {title.toUpperCase()}
          </option>
        ))}
      </select>
      {errors.title && (
        <p className="text-red-500 text-sm mt-1">{errors.title.message}</p>
      )}
    </div>
  );
};

export default ContactTitle;
