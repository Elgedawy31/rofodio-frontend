import React, { useState } from "react";
import { SubmitHandler, useForm } from "react-hook-form";
import { User, Lock } from "lucide-react";
import showToast from "@rofodio/utils/show-toast";

interface FormData {
  firstName: string;
  lastName: string;
  email: string;
  domain: string;
  phone: string;
  password: string;
  confirmPassword: string;
  status: string;
}
const EditUser: React.FC = () => {
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
    watch,
  } = useForm({
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      domain: "",
      phone: "",
      password: "",
      confirmPassword: "",
      status: "",
    },
  });

  const [generatedPassword, setGeneratedPassword] = useState<string>("");
  const [isDeleteModalOpen, setDeleteModalOpen] = useState<boolean>(false);

  const generatePassword = () => {
    const length = 16;
    const charset =
      "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*";
    let password = "";
    for (let i = 0; i < length; i++) {
      password += charset.charAt(Math.floor(Math.random() * charset.length));
    }
    setGeneratedPassword(password);
    setValue("password", password);
    setValue("confirmPassword", password);
  };

  const onSubmit: SubmitHandler<FormData> = async () => {
    try {

      //! Add API call here

      window.history.back();
    } catch (error) {
      showToast("Failed to update user", "error");
    }
  };

  return (
    <div className="p-6 min-h-screen bg-white">
      <div className="flex items-center gap-2 mb-4">
        <User className="w-5 h-5 text-gray-700" />
        <h3 className="text-sm lg:text-base font-semibold text-gray-700">
          Edit User Information
        </h3>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="w-full">
        <div className="lg:border-2 lg:border-gray-200 rounded-2xl lg:p-6">
          <div className="space-y-4 mb-8">
            {/* Name Fields */}
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  First Name
                </label>
                <input
                  {...register("firstName", {
                    required: "First name is required",
                  })}
                  type="text"
                  className="w-full p-2 border border-gray-200 rounded-lg bg-white text-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                {errors.firstName && (
                  <div className="mt-1 text-sm text-red-600 bg-red-50 p-2 rounded-lg">
                    {errors.firstName.message}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Last Name
                </label>
                <input
                  {...register("lastName", {
                    required: "Last name is required",
                  })}
                  type="text"
                  className="w-full p-2 border border-gray-200 rounded-lg bg-white text-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                {errors.lastName && (
                  <div className="mt-1 text-sm text-red-600 bg-red-50 p-2 rounded-lg">
                    {errors.lastName.message}
                  </div>
                )}
              </div>
            </div>

            {/* Email and Domain Fields */}
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email
                </label>
                <input
                  {...register("email", { required: "Email is required" })}
                  type="email"
                  placeholder="enter your email"
                  className="w-full p-2 border border-gray-200 rounded-lg bg-gray-100 text-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  disabled
                />
                {errors.email && (
                  <div className="mt-1 text-sm text-red-600 bg-red-50 p-2 rounded-lg">
                    {errors.email.message}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Domain Name
                </label>
                <select
                  {...register("domain")}
                  className="w-full p-2 border border-gray-200 rounded-lg bg-white text-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option className='dark:bg-gray-800'  value="" disabled>
                    Select your domain
                  </option>
                  <option className='dark:bg-gray-800' value=".com">.Com</option>
                  <option className='dark:bg-gray-800' value=".io">.io</option>
                </select>
                {errors.domain && (
                  <div className="mt-1 text-sm text-red-600 bg-red-50 p-2 rounded-lg">
                    {errors.domain.message}
                  </div>
                )}
              </div>
            </div>

            {/* Phone and Status Fields */}
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Phone Number
                </label>
                <input
                  {...register("phone", {
                    required: "Phone number is required",
                  })}
                  type="tel"
                  placeholder="phone number"
                  className="w-full p-2 border border-gray-200 rounded-lg bg-white text-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                {errors.phone && (
                  <div className="mt-1 text-sm text-red-600 bg-red-50 p-2 rounded-lg">
                    {errors.phone.message}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Status
                </label>
                <select
                  {...register("status")}
                  className="w-full p-2 border border-gray-200 rounded-lg bg-white text-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option className='dark:bg-gray-800' value="" disabled>
                    Select your status
                  </option>
                  <option className='dark:bg-gray-800' value="active">Active</option>
                  <option className='dark:bg-gray-800' value="inactive">Inactive</option>
                </select>
                {errors.status && (
                  <div className="mt-1 text-sm text-red-600 bg-red-50 p-2 rounded-lg">
                    {errors.status.message}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Password Section */}
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-4">
              <Lock className="w-5 h-5 text-gray-700" />
              <h3 className="text-sm lg:text-base font-semibold text-gray-700">
                Password
              </h3>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Password
                </label>
                <input
                  {...register("password", {
                    required: "Password is required",
                    minLength: {
                      value: 6,
                      message: "Password must be at least 6 characters",
                    },
                  })}
                  type="password"
                  className="w-full p-2 border border-gray-200 rounded-lg bg-white text-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                {errors.password && (
                  <div className="mt-1 text-sm text-red-600 bg-red-50 p-2 rounded-lg">
                    {errors.password.message}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Confirm Password
                </label>
                <input
                  {...register("confirmPassword", {
                    validate: (value) =>
                      value === watch("password") || "Passwords must match",
                  })}
                  type="password"
                  className="w-full p-2 border border-gray-200 rounded-lg bg-white text-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                {errors.confirmPassword && (
                  <div className="mt-1 text-sm text-red-600 bg-red-50 p-2 rounded-lg">
                    {errors.confirmPassword.message}
                  </div>
                )}
              </div>
            </div>

            <div className="mt-4">
              <p className="text-sm text-gray-700 font-semibold mb-2">
                Or automatically generate a strong password with 16 characters
              </p>
              <div className="flex gap-4">
                <input
                  type="text"
                  value={generatedPassword}
                  readOnly
                  className="flex-1 p-2 border border-gray-200 rounded-lg bg-gray-50 text-gray-700"
                  placeholder="Generated password will appear here"
                />
                <button
                  type="button"
                  onClick={generatePassword}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Generate
                </button>
              </div>
            </div>
          </div>

          <div className="flex justify-between gap-4 mt-6">
            <div>
              <button
                type="button"
                onClick={() => setDeleteModalOpen(true)}
                className="px-8 py-2 rounded-2xl border border-red-500 bg-red-500 text-white hover:bg-white hover:text-red-500 transition-colors"
              >
                Delete User
              </button>
            </div>

            <div className="flex gap-4">
              <button
                type="button"
                onClick={() => window.history.back()}
                className="px-8 py-2 rounded-2xl border border-gray-200 text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-8 py-2 rounded-2xl bg-blue-600 text-white hover:bg-blue-700 transition-colors disabled:opacity-50"
              >
                {isSubmitting ? "Updating..." : "Update User"}
              </button>
            </div>
          </div>
        </div>
      </form>

      {/* Delete Modal would go here */}
      {isDeleteModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
          <div className="bg-white p-6 rounded-lg max-w-md w-full">
            <h3 className="text-lg font-semibold mb-4">Confirm Deletion</h3>
            <p className="mb-6">
              Are you sure you want to delete this user? This action cannot be
              undone.
            </p>
            <div className="flex justify-end gap-4">
              <button
                onClick={() => setDeleteModalOpen(false)}
                className="px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  // Handle delete
                  setDeleteModalOpen(false);
                }}
                className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EditUser;
