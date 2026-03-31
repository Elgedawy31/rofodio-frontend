import React from "react";

import { useFieldArray, UseFormRegister, UseFormSetValue, UseFormWatch, Control } from "react-hook-form";
import { FormValues, phoneTypeOptions } from "./types";


interface ContactPhoneNumbersProps {
  register: UseFormRegister<FormValues>;
  setValue: UseFormSetValue<FormValues>;
  watch: UseFormWatch<FormValues>;
  control: Control<FormValues>
  errors: any;
  updateContactError?: any;
}

const ContactPhoneNumbers: React.FC<ContactPhoneNumbersProps> = ({
  register,
  setValue,
  watch,
  control,
  errors,
  updateContactError,
}) => {
  const { fields, append, prepend, remove, swap, move, insert } = useFieldArray({
    control,
    name: "phoneNumbers" as never,
  });

  return (
    <div>
      <label className="block text-gray-500 dark:text-gray-300 text-lg font-semibold mb-2">
        Phone Numbers
      </label>
      <div className="space-y-4">
        {fields.map((field, index) => (
          <div className="space-y-2">
            <div className="flex items-center gap-2" key={field.id}>
              <input
                type="tel"
                {...register(`phoneNumbers.${index}.phone` as const)}
                className={`w-full border ${errors?.phoneNumbers?.[index]?.phone
                  ? "border-red-500"
                  : "border-gray-300 dark:border-gray-600"
                  } rounded-lg px-3 py-2 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white `}
                placeholder="Phone Number"
              />
              <div className="relative">
                <select
                  // value={selectedPhoneType}
                  // onChange={(e) => setSelectedPhoneType(e.target.value as PhoneType)}
                  {...register(`phoneNumbers.${index}.phoneType` as const)}
                  className="border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white appearance-none pr-8"
                >
                  {phoneTypeOptions.map((type) => (
                    <option className='dark:bg-gray-800' key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="button"
                onClick={() => index === 0 ? append({ phone: "", phoneType: "mobile" }) : remove(index)}
                className={`min-w-[35px] py-2 ${index === 0 ? "bg-primary-600 hover:bg-primary-700" : "bg-red-500 hover:bg-red-700"}  text-center text-white rounded-lg `}
              >
                {index === 0 ? "+" : "-"}
              </button>
            </div>
            <p className="text-red-500 text-sm mt-1">
              {(updateContactError &&
                updateContactError?.message === "A contact with this phoneNumber already exists" && updateContactError?.message) || errors?.phoneNumbers?.[index]?.phone?.message}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ContactPhoneNumbers;
