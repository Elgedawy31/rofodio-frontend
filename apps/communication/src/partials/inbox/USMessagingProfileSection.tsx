import React from "react";
import { Controller, Control, FieldErrors } from "react-hook-form";
import { Globe } from "lucide-react";
import { FormData } from "../../types/smsGuard.schema";
import { formStyles } from "../../utils/formStyles";
import { companyTypeOptions, stockExchangeOptions } from "../../utils/formOptions";

interface USMessagingProfileSectionProps {
  control: Control<FormData>;
  errors: FieldErrors<FormData>;
}

const USMessagingProfileSection: React.FC<USMessagingProfileSectionProps> = ({
  control,
  errors,
}) => {
  return (
    <div className={formStyles.sectionClassName}>
      <div className={formStyles.sectionHeaderClassName}>
        <Globe size={24} className="text-primary-600" />
        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
          US Messaging Profile Information
        </h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Friendly Name */}
        <div>
          <label className={formStyles.labelClassName}>Friendly Name *</label>
          <Controller
            name="usMessagingProfileInformation.friendlyName"
            control={control}
            render={({ field }) => (
              <input
                {...field}
                type="text"
                className={formStyles.inputClassName}
                placeholder="Enter friendly name"
              />
            )}
          />
          {errors.usMessagingProfileInformation?.friendlyName && (
            <p className={formStyles.errorClassName}>
              {errors.usMessagingProfileInformation.friendlyName.message}
            </p>
          )}
        </div>
        {/* Company Type */}
        <div>
          <label className={formStyles.labelClassName}>Company Type</label>
          <Controller
            name="usMessagingProfileInformation.company_type"
            control={control}
            render={({ field }) => (
              <select {...field} className={formStyles.selectClassName}>
                {companyTypeOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            )}
          />
        </div>

        {/* Stock Exchange */}
        <div>
          <label className={formStyles.labelClassName}>Stock Exchange</label>
          <Controller
            name="usMessagingProfileInformation.stock_exchange"
            control={control}
            render={({ field }) => (
              <select {...field} className={formStyles.selectClassName}>
                {stockExchangeOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            )}
          />
        </div>

        {/* Stock Ticker */}
        <div>
          <label className={formStyles.labelClassName}>Stock Ticker</label>
          <Controller
            name="usMessagingProfileInformation.stock_ticker"
            control={control}
            render={({ field }) => (
              <input
                {...field}
                type="text"
                className={formStyles.inputClassName}
                placeholder="Enter stock ticker"
                maxLength={10}
              />
            )}
          />
          {errors.usMessagingProfileInformation?.stock_ticker && (
            <p className={formStyles.errorClassName}>
              {errors.usMessagingProfileInformation.stock_ticker.message}
            </p>
          )}
        </div>


      </div>
    </div>
  );
};

export default USMessagingProfileSection;
