import React from "react";
import { Controller, Control, FieldErrors } from "react-hook-form";
import { User } from "lucide-react";
import { FormData } from "../../types/smsGuard.schema";
import { formStyles } from "../../utils/formStyles";
import { jobPositionOptions } from "../../utils/formOptions";

interface AuthorizedRepresentativeSectionProps {
  control: Control<FormData>;
  errors: FieldErrors<FormData>;
}

const AuthorizedRepresentativeSection: React.FC<AuthorizedRepresentativeSectionProps> = ({
  control,
  errors,
}) => {
  return (
    <div className={formStyles.sectionClassName}>
      <div className={formStyles.sectionHeaderClassName}>
        <User size={24} className="text-primary-600" />
        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
          Authorized Representative
        </h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* First Name */}
        <div>
          <label className={formStyles.labelClassName}>First Name *</label>
          <Controller
            name="authorizedRep.attributes.first_name"
            control={control}
            render={({ field }) => (
              <input
                {...field}
                type="text"
                className={formStyles.inputClassName}
                placeholder="Enter first name"
              />
            )}
          />
          {errors.authorizedRep?.attributes?.first_name && (
            <p className={formStyles.errorClassName}>
              {errors.authorizedRep.attributes.first_name.message}
            </p>
          )}
        </div>

        {/* Last Name */}
        <div>
          <label className={formStyles.labelClassName}>Last Name *</label>
          <Controller
            name="authorizedRep.attributes.last_name"
            control={control}
            render={({ field }) => (
              <input
                {...field}
                type="text"
                className={formStyles.inputClassName}
                placeholder="Enter last name"
              />
            )}
          />
          {errors.authorizedRep?.attributes?.last_name && (
            <p className={formStyles.errorClassName}>
              {errors.authorizedRep.attributes.last_name.message}
            </p>
          )}
        </div>

        {/* Business Title */}
        <div>
          <label className={formStyles.labelClassName}>Business Title *</label>
          <Controller
            name="authorizedRep.attributes.business_title"
            control={control}
            render={({ field }) => (
              <input
                {...field}
                type="text"
                className={formStyles.inputClassName}
                placeholder="Enter business title"
              />
            )}
          />
          {errors.authorizedRep?.attributes?.business_title && (
            <p className={formStyles.errorClassName}>
              {errors.authorizedRep.attributes.business_title.message}
            </p>
          )}
        </div>

        {/* Job Position */}
        <div>
          <label className={formStyles.labelClassName}>Job Position *</label>
          <Controller
            name="authorizedRep.attributes.job_position"
            control={control}
            render={({ field }) => (
              <select {...field} className={formStyles.selectClassName}>
                {jobPositionOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            )}
          />
          {errors.authorizedRep?.attributes?.job_position && (
            <p className={formStyles.errorClassName}>
              {errors.authorizedRep.attributes.job_position.message}
            </p>
          )}
        </div>

        {/* Phone Number */}
        <div>
          <label className={formStyles.labelClassName}>Phone Number *</label>
          <Controller
            name="authorizedRep.attributes.phone_number"
            control={control}
            render={({ field }) => (
              <input
                {...field}
                type="tel"
                className={formStyles.inputClassName}
                placeholder="Enter phone number"
              />
            )}
          />
          {errors.authorizedRep?.attributes?.phone_number && (
            <p className={formStyles.errorClassName}>
              {errors.authorizedRep.attributes.phone_number.message}
            </p>
          )}
        </div>

        {/* Email */}
        <div>
          <label className={formStyles.labelClassName}>Email *</label>
          <Controller
            name="authorizedRep.attributes.email"
            control={control}
            render={({ field }) => (
              <input
                {...field}
                type="email"
                className={formStyles.inputClassName}
                placeholder="Enter email address"
              />
            )}
          />
          {errors.authorizedRep?.attributes?.email && (
            <p className={formStyles.errorClassName}>
              {errors.authorizedRep.attributes.email.message}
            </p>
          )}
        </div>

        {/* Friendly Name */}
        <div className="md:col-span-2">
          <label className={formStyles.labelClassName}>Friendly Name</label>
          <Controller
            name="authorizedRep.friendlyName"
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
        </div>
      </div>
    </div>
  );
};

export default AuthorizedRepresentativeSection;
