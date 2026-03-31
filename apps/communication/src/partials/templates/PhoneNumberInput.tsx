import React, { useState } from "react";
import { Plus, X } from "lucide-react";
import { UseFormSetValue } from "react-hook-form";

interface PhoneNumberInputProps {
  selectedPhoneNumbers: string[];
  setSelectedPhoneNumbers: React.Dispatch<React.SetStateAction<string[]>>;
  error?: string;
  setValue: UseFormSetValue<{
    recipients: string[];
    scheduleDate: string;
    scheduleTime: string;
    message: string;
    directPhoneNumbers?: string[];
  }>;
}

const PhoneNumberInput: React.FC<PhoneNumberInputProps> = ({
  selectedPhoneNumbers = [],
  setSelectedPhoneNumbers,
  error,
  setValue,
}) => {
  const [phoneInput, setPhoneInput] = useState("");
  const [inputError, setInputError] = useState("");

  const validatePhoneNumber = (phone: string): boolean => {
    // Remove all non-digit characters
    const cleaned = phone.replace(/\D/g, "");

    // Validate Egyptian phone numbers:
    const egyptRegex = /^(\+?20|0)?1[0-9]{9}$/;
    // Validate US phone numbers:
    const usRegex = /^(1\s?)?(\(\d{3}\)|\d{3})[\s\-]?\d{3}[\s\-]?\d{4}$/;

    return egyptRegex.test(cleaned) || usRegex.test(phone);
  };

  const formatPhoneNumber = (phone: string): string => {
    // Remove all non-digit characters
    const cleaned = phone.replace(/\D/g, "");

    // Handle Egyptian numbers
    if (/^(\+?20|0)?1[0-9]{9}$/.test(cleaned)) {
      if (cleaned.startsWith("20") && cleaned.length === 11) {
        return `+20 ${cleaned.substring(2, 3)} ${cleaned.substring(3, 6)} ${cleaned.substring(6, 9)} ${cleaned.substring(9)}`;
      }
      if (cleaned.startsWith("0") && cleaned.length === 11) {
        return `${cleaned.substring(0, 2)} ${cleaned.substring(2, 5)} ${cleaned.substring(5, 8)} ${cleaned.substring(8)}`;
      }
      if (cleaned.length === 10) {
        return `0${cleaned.substring(0, 1)} ${cleaned.substring(1, 4)} ${cleaned.substring(4, 7)} ${cleaned.substring(7)}`;
      }
    }

    // Handle US numbers
    if (/^(1\s?)?(\(\d{3}\)|\d{3})[\s\-]?\d{3}[\s\-]?\d{4}$/.test(phone)) {
      if (cleaned.length === 10) {
        return `(${cleaned.substring(0, 3)}) ${cleaned.substring(3, 6)}-${cleaned.substring(6)}`;
      }
      if (cleaned.length === 11 && cleaned.startsWith("1")) {
        return `1 (${cleaned.substring(1, 4)}) ${cleaned.substring(4, 7)}-${cleaned.substring(7)}`;
      }
    }

    // Return original if formatting fails
    return phone;
  };

  const handleAddPhoneNumber = () => {
    if (!phoneInput.trim()) {
      setInputError("Phone number cannot be empty");
      return;
    }

    if (!validatePhoneNumber(phoneInput)) {
      setInputError(
        "Please enter a valid phone number (Egyptian: 01012345678 or US: 123-456-7890)"
      );
      return;
    }

    const formattedNumber = formatPhoneNumber(phoneInput);

    if (selectedPhoneNumbers.includes(formattedNumber)) {
      setInputError("This phone number is already added");
      return;
    }

    const newPhoneNumbers = [...selectedPhoneNumbers, formattedNumber];
    setSelectedPhoneNumbers(newPhoneNumbers);
    if (setValue) {
      setValue("directPhoneNumbers", newPhoneNumbers, { shouldValidate: true });
    }
    setPhoneInput("");
    setInputError("");
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleAddPhoneNumber();
    }
  };

  const removePhoneNumber = (phoneNumber: string) => {
    const newPhoneNumbers = selectedPhoneNumbers.filter(
      (phone) => phone !== phoneNumber
    );
    setSelectedPhoneNumbers(newPhoneNumbers);
    if (setValue) {
      setValue("directPhoneNumbers", newPhoneNumbers, { shouldValidate: true });
    }
  };

  return (
    <div className="mb-6">
      <label className="text-sm font-medium mb-2 flex justify-between">
        Direct Phone Numbers:
        <span className="text-gray-500 dark:text-gray-300">
          {selectedPhoneNumbers.length} added
        </span>
      </label>
      <div className="relative">
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={phoneInput}
            onChange={(e) => {
              setPhoneInput(e.target.value);
              setInputError("");
            }}
            onKeyDown={handleKeyDown}
            placeholder="Enter phone number (Egyptian: +201012345678 or US: 123-456-7890)"
            className={`flex-1 border dark:border-gray-500 rounded-lg p-3 dark:bg-gray-900 ${error || inputError ? "border border-red-500 rounded-lg" : ""
              }`}
          />
          <button
            type="button"
            onClick={handleAddPhoneNumber}
            className="p-3 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors"
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>
        {(error || inputError) && (
          <p className="mt-1 text-sm text-red-500">{error || inputError}</p>
        )}

        {selectedPhoneNumbers.length > 0 && (
          <div className="p-2 mb-2 min-h-[40px] flex flex-wrap gap-2">
            {selectedPhoneNumbers.map((phoneNumber, index) => (
              <span
                key={index}
                className="bg-primary-100 dark:bg-gray-700 rounded-md px-3 py-2 text-sm flex items-center gap-2"
              >
                {phoneNumber}
                <X
                  className="w-4 h-4 cursor-pointer hover:text-red-500"
                  onClick={() => removePhoneNumber(phoneNumber)}
                />
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default PhoneNumberInput;
