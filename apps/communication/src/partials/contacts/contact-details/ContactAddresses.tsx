import React, { useState } from "react";
import { X } from "lucide-react";
import * as yup from "yup";
import { UseFormRegister, UseFormSetValue, UseFormWatch } from "react-hook-form";
import { FormValues, AddressType, addressTypeOptions } from "./types";

interface ContactAddressesProps {
  addresses: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
    addressType: string;
  }[];
  setAddresses: React.Dispatch<React.SetStateAction<{
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
    addressType: string;
  }[]>>;
  register: UseFormRegister<FormValues>;
  setValue: UseFormSetValue<FormValues>;
  watch: UseFormWatch<FormValues>;
  errors: any;
}

const ContactAddresses: React.FC<ContactAddressesProps> = ({
  addresses,
  setAddresses,
  register,
  setValue,
  watch,
  errors,
}) => {
  const [addressError, setAddressError] = useState<string | null>(null);
  const [selectedAddressType, setSelectedAddressType] = useState<AddressType>("home");
  const [showAddressForm, setShowAddressForm] = useState<boolean>(false);

  // Function to add an address to the list
  const addAddress = async () => {
    const street = watch("street") || "";
    const city = watch("city") || "";
    const state = watch("state") || "";
    const zipCode = watch("zipCode") || "";
    const country = watch("country") || "";

    // Create validation schema for address fields
    const addressSchema = yup.object({
      street: yup.string().required("Street address is required"),
      city: yup.string().required("City is required"),
      state: yup.string().required("State is required"),
      zipCode: yup.string().required("Zip code is required"),
      country: yup.string().required("Country is required"),
    });

    try {
      // Validate all fields and collect all errors
      await addressSchema.validate({
        street, city, state, zipCode, country
      }, { abortEarly: false });

      // If validation passes, add the address to the list
      const newAddresses = [...addresses, {
        street,
        city,
        state,
        zipCode,
        country,
        addressType: selectedAddressType
      }];

      setAddresses(newAddresses);
      setValue("addresses", newAddresses, {
        shouldValidate: true, // Trigger validation to clear errors
        shouldDirty: true
      });

      // Clear the input fields
      setValue("street", "");
      setValue("city", "");
      setValue("state", "");
      setValue("zipCode", "");
      setValue("country", "");

      setAddressError(null);
      setShowAddressForm(false); // Hide the form after adding
    } catch (error) {
      if (error instanceof yup.ValidationError) {
        // Display all validation errors
        setAddressError(error.errors.join(", "));
      }
    }
  };

  // Function to remove an address from the list
  const removeAddress = (index: number) => {
    const updatedAddresses = [...addresses];
    updatedAddresses.splice(index, 1);
    setAddresses(updatedAddresses);
    setValue("addresses", updatedAddresses, {
      shouldValidate: true, // Trigger validation to update errors
      shouldDirty: true
    });
  };

  return (
    <div>
      <label className="block text-gray-500 dark:text-gray-300 text-lg font-semibold mb-2">
        Addresses
      </label>

      {!showAddressForm ? (
        <button
          type="button"
          onClick={() => setShowAddressForm(true)}
          className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 flex items-center gap-2"
        >
          + Add Address
        </button>
      ) : (
        <div className="border border-gray-300 dark:border-gray-600 rounded-lg p-4 mb-4">
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-gray-500 dark:text-gray-300 text-sm font-medium mb-1">
                Street Address
              </label>
              <input
                type="text"
                {...register("street")}
                className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white"
                placeholder="Street address"
              />
            </div>
            <div>
              <label className="block text-gray-500 dark:text-gray-300 text-sm font-medium mb-1">
                City
              </label>
              <input
                type="text"
                {...register("city")}
                className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white"
                placeholder="City"
              />
            </div>
            <div>
              <label className="block text-gray-500 dark:text-gray-300 text-sm font-medium mb-1">
                State/Province
              </label>
              <input
                type="text"
                {...register("state")}
                className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white"
                placeholder="State/Province"
              />
            </div>
            <div>
              <label className="block text-gray-500 dark:text-gray-300 text-sm font-medium mb-1">
                Zip/Postal Code
              </label>
              <input
                type="text"
                {...register("zipCode")}
                className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white"
                placeholder="Zip/Postal code"
              />
            </div>
            <div>
              <label className="block text-gray-500 dark:text-gray-300 text-sm font-medium mb-1">
                Country
              </label>
              <input
                type="text"
                {...register("country")}
                className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white"
                placeholder="Country"
              />
            </div>
            <div>
              <label className="block text-gray-500 dark:text-gray-300 text-sm font-medium mb-1">
                Address Type
              </label>
              <select
                value={selectedAddressType}
                onChange={(e) => setSelectedAddressType(e.target.value as AddressType)}
                className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white"
              >
                {addressTypeOptions.map((type) => (
                  <option className='dark:bg-gray-800' key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {addressError && (
            <p className="text-red-500 text-sm mb-2">
              {addressError}
            </p>
          )}

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddressForm(false)}
              className="px-3 py-1 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={addAddress}
              className="px-3 py-1 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
            >
              Add
            </button>
          </div>
        </div>
      )}
      {errors.addresses && (
        <p className="text-red-500 text-sm mt-1">
          {errors.addresses.message}
        </p>
      )}

      {/* Display added addresses */}
      {addresses.length > 0 && (
        <div className="mt-2 space-y-2">
          {addresses.map((item, index) => (
            <div key={index} className="flex items-center gap-2 bg-gray-100 dark:bg-gray-700 p-2 rounded-lg">
              <span className="flex-1 text-gray-900 dark:text-white">
                {item.street}, {item.city}, {item.state} {item.zipCode}, {item.country}
                <span className="text-gray-500 dark:text-gray-300 text-sm ml-2">({item.addressType})</span>
              </span>
              <button
                type="button"
                onClick={() => removeAddress(index)}
                className="text-red-500 hover:text-red-700"
              >
                <X size={16} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ContactAddresses;
