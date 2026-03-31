import React, { useState } from "react";
import { UseFormRegister, UseFormSetValue, UseFormWatch, Control, useFieldArray } from "react-hook-form";
import { FormValues, EmailType, emailTypeOptions } from "./types";

interface ContactEmailsProps {
  register: UseFormRegister<FormValues>;
  setValue: UseFormSetValue<FormValues>;
  watch: UseFormWatch<FormValues>;
  control: Control<FormValues>
  errors: any;
  updateContactError?: any;
}

const ContactEmails: React.FC<ContactEmailsProps> = ({
  register,
  setValue,
  watch,
  control,
  errors,
  updateContactError,
}) => {
  const { fields, append, prepend, remove, swap, move, insert } = useFieldArray({
    control,
    name: "emails" as never,
  });
  return (
    <div>
      <label className="block text-gray-500 dark:text-gray-300 text-lg font-semibold mb-2">
        Email Addresses
      </label>
      <div className="space-y-4">
        {fields.map((field, index) => (
          <div className="space-y-2">
            <div className="flex items-center gap-2" key={field.id}>
              <input
                type="email"
                {...register(`emails.${index}.email` as const)}
                className={`w-full border ${errors?.emails?.[index]?.email
                  ? "border-red-500"
                  : "border-gray-300 dark:border-gray-600"
                  } rounded-lg px-3 py-2 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white `}
                placeholder="user@innovativeroofingpros.com"
              />
              <div className="relative">
                <select
                  {...register(`emails.${index}.emailType` as const)}
                  className="border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white appearance-none pr-8"
                >
                  {emailTypeOptions.map((type) => (
                    <option className='dark:bg-gray-800' key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="button"
                onClick={() => index === 0 ? append({ email: "", emailType: "work" }) : remove(index)}
                className={`min-w-[35px] py-2 ${index === 0 ? "bg-primary-600 hover:bg-primary-700" : "bg-red-500 hover:bg-red-700"}  text-center text-white rounded-lg `}
              >
                {index === 0 ? "+" : "-"}
              </button>
            </div>
            <p className="text-red-500 text-sm mt-1">
              {(updateContactError &&
                updateContactError?.message === "A contact with this email already exists" && updateContactError?.message) || errors?.emails?.[index]?.email?.message}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ContactEmails;
