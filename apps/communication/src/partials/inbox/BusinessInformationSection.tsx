import React from "react";
import { Controller, Control, FieldErrors } from "react-hook-form";
import { Building2 } from "lucide-react";
import { FormData } from "../../types/smsGuard.schema";
import { formStyles } from "../../utils/formStyles";
import {
  businessTypeOptions,
  businessIdentityOptions,
  businessIndustryOptions,
  businessRegionsOptions,
  businessRegistrationIdentifierOptions,
} from "../../utils/formOptions";

interface BusinessInformationSectionProps {
  control: Control<FormData>;
  errors: FieldErrors<FormData>;
}

const BusinessInformationSection: React.FC<BusinessInformationSectionProps> = ({
  control,
  errors,
}) => {
  return (
    <div className={`${formStyles.sectionClassName} space-y-6`}>
      <div className={formStyles.sectionHeaderClassName}>
        <Building2 size={24} className="text-primary-600" />
        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
          Business Information
        </h3>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Business Name - First field */}
        <div>
          <label className={formStyles.labelClassName}>Business Name *</label>
          <Controller
            name="businessName"
            control={control}
            render={({ field }) => (
              <input
                {...field}
                type="text"
                className={formStyles.inputClassName}
                placeholder="Enter business name"
              />
            )}
          />
          {errors.businessName && (
            <p className={formStyles.errorClassName}>{errors.businessName.message}</p>
          )}
        </div>
        {/* Friendly Name */}
        <div>
          <label className={formStyles.labelClassName}>Friendly Name</label>
          <Controller
            name="businessInformation.friendlyName"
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

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Business Type */}
        <div>
          <label className={formStyles.labelClassName}>Business Type</label>
          <Controller
            name="businessInformation.attributes.business_type"
            control={control}
            render={({ field }) => (
              <select {...field} className={formStyles.selectClassName}>
                {businessTypeOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            )}
          />
        </div>

        {/* Business Identity */}
        <div>
          <label className={formStyles.labelClassName}>Business Identity</label>
          <Controller
            name="businessInformation.attributes.business_identity"
            control={control}
            render={({ field }) => (
              <select {...field} className={formStyles.selectClassName}>
                {businessIdentityOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            )}
          />
        </div>

        {/* Business Industry */}
        <div>
          <label className={formStyles.labelClassName}>
            Business Industry *
          </label>
          <Controller
            name="businessInformation.attributes.business_industry"
            control={control}
            render={({ field }) => (
              <select {...field} className={formStyles.selectClassName}>
                {businessIndustryOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            )}
          />
          {errors.businessInformation?.attributes?.business_industry && (
            <p className={formStyles.errorClassName}>
              {errors.businessInformation.attributes.business_industry.message}
            </p>
          )}
        </div>

        {/* Business Name (Internal) */}
        <div>
          <label className={formStyles.labelClassName}>
            Business Name (Internal)
          </label>
          <Controller
            name="businessInformation.attributes.business_name"
            control={control}
            render={({ field }) => (
              <input
                {...field}
                type="text"
                className={formStyles.inputClassName}
                placeholder="Enter internal business name"
              />
            )}
          />
        </div>

        {/* Business Regions of Operation */}
        <div>
          <label className={formStyles.labelClassName}>
            Business Regions of Operation *
          </label>
          <Controller
            name="businessInformation.attributes.business_regions_of_operation"
            control={control}
            render={({ field }) => (
              <select {...field} className={formStyles.selectClassName}>
                {businessRegionsOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            )}
          />
          {errors.businessInformation?.attributes?.business_regions_of_operation && (
            <p className={formStyles.errorClassName}>
              {errors.businessInformation.attributes.business_regions_of_operation.message}
            </p>
          )}
        </div>

        {/* Business Registration Identifier */}
        <div>
          <label className={formStyles.labelClassName}>
            Business Registration Identifier
          </label>
          <Controller
            name="businessInformation.attributes.business_registration_identifier"
            control={control}
            render={({ field }) => (
              <select {...field} className={formStyles.selectClassName}>
                {businessRegistrationIdentifierOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            )}
          />
        </div>

        {/* Business Registration Number */}
        <div>
          <label className={formStyles.labelClassName}>
            Business Registration Number
          </label>
          <Controller
            name="businessInformation.attributes.business_registration_number"
            control={control}
            render={({ field }) => (
              <input
                {...field}
                type="text"
                className={formStyles.inputClassName}
                placeholder="Enter registration number"
              />
            )}
          />
        </div>

        {/* Website URL */}
        <div>
          <label className={formStyles.labelClassName}>Website URL</label>
          <Controller
            name="businessInformation.attributes.website_url"
            control={control}
            render={({ field }) => (
              <input
                {...field}
                type="url"
                className={formStyles.inputClassName}
                placeholder="https://example.com"
              />
            )}
          />
          {errors.businessInformation?.attributes?.website_url && (
            <p className={formStyles.errorClassName}>
              {errors.businessInformation.attributes.website_url.message}
            </p>
          )}
        </div>


      </div>

      {/* Social Media Profile URLs */}
      <div>
        <label className={formStyles.labelClassName}>Social Media Profile URL</label>
        <Controller
          name={`businessInformation.attributes.social_media_profile_urls`}
          control={control}
          render={({ field }) => (
            <input
              {...field}
              type="url"
              className={formStyles.inputClassName}
              placeholder="https://facebook.com/yourcompany"
            />
          )}
        />
        {errors.businessInformation?.attributes?.social_media_profile_urls && (
          <p className={formStyles.errorClassName}>
            {errors.businessInformation.attributes.social_media_profile_urls.message}
          </p>
        )}

      </div>
    </div>
  );
};

export default BusinessInformationSection;
