import React from "react";
import { Controller, Control, FieldErrors } from "react-hook-form";
import { MapPin } from "lucide-react";
import { FormData } from "../../types/smsGuard.schema";
import { formStyles } from "../../utils/formStyles";

interface BusinessAddressSectionProps {
  control: Control<FormData>;
  errors: FieldErrors<FormData>;
}

const BusinessAddressSection: React.FC<BusinessAddressSectionProps> = ({
  control,
  errors,
}) => {
  return (
    <div className={formStyles.sectionClassName}>
      <div className={formStyles.sectionHeaderClassName}>
        <MapPin size={24} className="text-primary-600" />
        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
          Business Address
        </h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Customer Name */}
        <div className="md:col-span-2">
          <label className={formStyles.labelClassName}>Customer Name *</label>
          <Controller
            name="businessAddress.customerName"
            control={control}
            render={({ field }) => (
              <input
                {...field}
                type="text"
                className={formStyles.inputClassName}
                placeholder="Enter customer name"
              />
            )}
          />
          {errors.businessAddress?.customerName && (
            <p className={formStyles.errorClassName}>
              {errors.businessAddress.customerName.message}
            </p>
          )}
        </div>

        {/* Street */}
        <div>
          <label className={formStyles.labelClassName}>Street *</label>
          <Controller
            name="businessAddress.street"
            control={control}
            render={({ field }) => (
              <input
                {...field}
                type="text"
                className={formStyles.inputClassName}
                placeholder="Enter street address"
              />
            )}
          />
          {errors.businessAddress?.street && (
            <p className={formStyles.errorClassName}>
              {errors.businessAddress.street.message}
            </p>
          )}
        </div>

        {/* Street Secondary */}
        <div>
          <label className={formStyles.labelClassName}>Street Secondary</label>
          <Controller
            name="businessAddress.streetSecondary"
            control={control}
            render={({ field }) => (
              <input
                {...field}
                type="text"
                className={formStyles.inputClassName}
                placeholder="Apt, suite, etc."
              />
            )}
          />
        </div>

        {/* City */}
        <div>
          <label className={formStyles.labelClassName}>City *</label>
          <Controller
            name="businessAddress.city"
            control={control}
            render={({ field }) => (
              <input
                {...field}
                type="text"
                className={formStyles.inputClassName}
                placeholder="Enter city"
              />
            )}
          />
          {errors.businessAddress?.city && (
            <p className={formStyles.errorClassName}>
              {errors.businessAddress.city.message}
            </p>
          )}
        </div>

        {/* Region */}
        <div>
          <label className={formStyles.labelClassName}>Region *</label>
          <Controller
            name="businessAddress.region"
            control={control}
            render={({ field }) => (
              <input
                {...field}
                type="text"
                className={formStyles.inputClassName}
                placeholder="State/Province (2 chars)"
                maxLength={2}
              />
            )}
          />
          {errors.businessAddress?.region && (
            <p className={formStyles.errorClassName}>
              {errors.businessAddress.region.message}
            </p>
          )}
        </div>

        {/* Postal Code */}
        <div>
          <label className={formStyles.labelClassName}>Postal Code *</label>
          <Controller
            name="businessAddress.postalCode"
            control={control}
            render={({ field }) => (
              <input
                {...field}
                type="text"
                className={formStyles.inputClassName}
                placeholder="Enter postal code"
              />
            )}
          />
          {errors.businessAddress?.postalCode && (
            <p className={formStyles.errorClassName}>
              {errors.businessAddress.postalCode.message}
            </p>
          )}
        </div>

        {/* ISO Country */}
        <div>
          <label className={formStyles.labelClassName}>Country *</label>
          <Controller
            name="businessAddress.isoCountry"
            control={control}
            render={({ field }) => (
              <input
                {...field}
                type="text"
                className={formStyles.inputClassName}
                placeholder="Country code (2 chars)"
                maxLength={2}
              />
            )}
          />
          {errors.businessAddress?.isoCountry && (
            <p className={formStyles.errorClassName}>
              {errors.businessAddress.isoCountry.message}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default BusinessAddressSection;
