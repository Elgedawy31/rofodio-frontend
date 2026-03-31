import React, { useState } from "react";
import { X } from "lucide-react";
import { useForm } from "react-hook-form";
import areaCodes from "../../data/areaCodes.json"; // Assuming area codes are stored in a JSON file


interface FilterValues {
  countryCode: string;
  areaCode: string;
  limit: string;
  voiceEnabled: boolean;
  smsEnabled: boolean;
  mmsEnabled: boolean;
  faxEnabled: boolean;
}

interface FilterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApply: (data: any) => void;
  selectedCountry?: {
    countryCode?: string;
    areaCode?: string;
    smsEnabled?: boolean;
  };
}

function FilterModal({ isOpen, onClose, onApply, selectedCountry }: FilterModalProps) {
  const [filterValues, setFilterValues] = useState<FilterValues>({
    countryCode: "US",
    areaCode: "334",
    limit: "10",
    voiceEnabled: true,
    smsEnabled: true,
    mmsEnabled: true,
    faxEnabled: false,
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      countryCode: "US",
      areaCode: selectedCountry?.areaCode || filterValues.areaCode,
      voiceEnabled: filterValues.voiceEnabled,
      smsEnabled: selectedCountry?.smsEnabled || filterValues.smsEnabled,
      mmsEnabled: filterValues.mmsEnabled,
      faxEnabled: filterValues.faxEnabled,
    },
  });

  if (!isOpen) return null;

  const handleOverlayClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const onSubmit = (data: any) => {
    onApply(data);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50"
      onClick={handleOverlayClick}
    >
      <div className="bg-white dark:bg-gray-800 rounded-lg py-6 px-10 w-[500px]">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            Filter Numbers
          </h3>
          <span
            className="bg-primary-50 dark:bg-primary-800/50 dark:hover:bg-primary-700 hover:bg-primary-200 rounded-full w-8 h-8 flex justify-center items-center cursor-pointer"
            onClick={onClose}
          >
            <X className="text-primary-900 dark:text-primary-200" size={20} />
          </span>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Country Input */}
          <div className="w-full">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Country
            </label>
            <input
              type="text"
              value="US"
              disabled
              className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 bg-gray-100 dark:bg-gray-600 text-gray-900 dark:text-gray-100"
              {...register("countryCode")}
            />
            {errors.countryCode && (
              <p className="mt-1 text-sm text-red-500">
                {errors.countryCode.message}
              </p>
            )}
          </div>

          {/* Area Code Input */}
          <div className="w-full">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Area Code
            </label>
            <select
              {...register("areaCode")}
              className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
            >
              <option className='dark:bg-gray-800' value="">Please Select</option>
              {areaCodes.map((area: { areaCode: string; region: string }) => (
                <option className='dark:bg-gray-800' key={area.areaCode} value={area.areaCode}>
                  {area.region} ({area.areaCode})
                </option>
              ))}
            </select>
            {errors.areaCode && (
              <p className="mt-1 text-sm text-red-500">
                {errors.areaCode.message}
              </p>
            )}
          </div>

          {/* Capabilities Checkboxes */}
          <div className="w-full">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Capabilities
            </label>
            <div className="grid grid-cols-2 gap-3">
              {/* Voice Enabled Checkbox */}
              <div className="flex items-center">
                <input
                  type="checkbox"
                  {...register("voiceEnabled")}
                  id="filterVoiceEnabled"
                  className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500 dark:border-gray-600 dark:focus:ring-primary-600"
                />
                <label
                  htmlFor="filterVoiceEnabled"
                  className="ml-2 text-sm font-medium text-gray-700 dark:text-gray-300"
                >
                  Voice
                </label>
              </div>

              {/* SMS Enabled Checkbox */}
              <div className="flex items-center">
                <input
                  type="checkbox"
                  {...register("smsEnabled")}
                  id="filterSmsEnabled"
                  className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500 dark:border-gray-600 dark:focus:ring-primary-600"
                />
                <label
                  htmlFor="filterSmsEnabled"
                  className="ml-2 text-sm font-medium text-gray-700 dark:text-gray-300"
                >
                  SMS
                </label>
              </div>

              {/* MMS Enabled Checkbox */}
              <div className="flex items-center">
                <input
                  type="checkbox"
                  {...register("mmsEnabled")}
                  id="filterMmsEnabled"
                  className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500 dark:border-gray-600 dark:focus:ring-primary-600"
                />
                <label
                  htmlFor="filterMmsEnabled"
                  className="ml-2 text-sm font-medium text-gray-700 dark:text-gray-300"
                >
                  MMS
                </label>
              </div>

              {/* Fax Enabled Checkbox */}
              <div className="flex items-center">
                <input
                  type="checkbox"
                  {...register("faxEnabled")}
                  id="filterFaxEnabled"
                  className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500 dark:border-gray-600 dark:focus:ring-primary-600"
                />
                <label
                  htmlFor="filterFaxEnabled"
                  className="ml-2 text-sm font-medium text-gray-700 dark:text-gray-300"
                >
                  Fax
                </label>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-full hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-primary-500 text-white rounded-full hover:bg-primary-600"
            >
              Filter
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default FilterModal;
