import React from "react";
import { UseFormRegister } from "react-hook-form";
import { FormValues } from "./types";

interface ContactAdditionalInfoProps {
  register: UseFormRegister<FormValues>;
  errors: any;
}

const ContactAdditionalInfo: React.FC<ContactAdditionalInfoProps> = ({
  register,
  errors,
}) => {
  return (
    <div className="grid grid-cols-2 gap-4">
      <div>
        <label className="block text-gray-500 dark:text-gray-300 text-lg font-semibold">
          Phonetic Name
        </label>
        <input
          type="text"
          {...register("phonetic")}
          className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white"
          placeholder="Phonetic pronunciation"
        />
      </div>
      <div>
        <label className="block text-gray-500 dark:text-gray-300 text-lg font-semibold">
          Nickname
        </label>
        <input
          type="text"
          {...register("nickname")}
          className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white"
          placeholder="Nickname"
        />
      </div>
    </div>
  );
};

export default ContactAdditionalInfo;
