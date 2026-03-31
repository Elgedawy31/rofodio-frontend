import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import { User, Lock } from "lucide-react";
import { yupResolver } from "@hookform/resolvers/yup";
import { useDispatch, useSelector } from "react-redux";
import Cookies from "js-cookie";

import { createAdditionalEmail } from "@rofodio/store/email-slice";
import { getWorkspaceById } from "@rofodio/store/workspace-slice";
import { AppDispatch, RootState } from "@/store/Store";
import { AuthUser } from "@rofodio/types/emails";
import { Workspace } from "@rofodio/types/workspaces";
import showToast from "@rofodio/utils/show-toast";
import { getAllUsers } from "@rofodio/store/auth-slice";

// Define the form data interface based on the schema
type FormData = yup.InferType<typeof schema>;

// Define the component props interface
interface EmailNewUserProps {
  userId?: string;
  onClose: () => void;
}

// Define the form schema using Yup
const schema = yup.object({
  emailUsername: yup.string().required("Email username is required"),
  domain: yup
    .string()
    .required("Domain is required")
    .matches(
      /^[a-zA-Z0-9-]+\.[a-zA-Z]{2,}$/,
      "Invalid domain format (e.g., company.com)"
    ),
  password: yup.string().min(6, "Password must be at least 6 characters"),
  confirmPassword: yup
    .string()
    .oneOf([yup.ref("password"), undefined], "Passwords don't match"),
  userId: yup.string(),
});

const EmailNewUser: React.FC<EmailNewUserProps> = ({
  userId = "",
  onClose,
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const [generatedPassword, setGeneratedPassword] = useState<string>("");
  const [currentDomains, setCurrentDomains] = useState<string[]>([]);

  const { user } = useSelector((state: RootState) => state.auth) as {
    user: AuthUser | null;
  };
  const { currentWorkspace } = useSelector(
    (state: RootState) => state.workspace
  ) as { currentWorkspace: Workspace | null };

  useEffect(() => {
    if (user?.workspace) {
      dispatch(getWorkspaceById(user.workspace));
    }
  }, [dispatch, user]);

  useEffect(() => {
    if (currentWorkspace?.domains) {
      setCurrentDomains(currentWorkspace.domains);
    }
  }, [currentWorkspace]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setValue,
    reset
  } = useForm<FormData>({
    resolver: yupResolver(schema),
    defaultValues: {
      emailUsername: "",
      domain: "",
      password: "",
      confirmPassword: "",
      userId: userId,
    },
  });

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

  const onSubmit = async (values: FormData) => {
    try {
      const token = Cookies.get("token") || "";
      const email = `${values.emailUsername}@${values.domain}`;

      if (!user || !user.workspace) {
        showToast("User is not authenticated or workspace is missing", "error");
        return;
      }

      const workspaceId = user.workspace;
      const { password } = values;
      // Ensure userId is a string
      const userIdValue = userId || "";

      // Type assertion for createAdditionalEmail parameters
      const result = await dispatch(
        createAdditionalEmail({
          domain: values.domain,
          emailData: {
            email,
            password: password || "",
            userId: userIdValue,
          },
          token,
          workspaceId,
        })
      ).unwrap();

      if (result) {
        showToast("Additional email created successfully", "success");
        dispatch(getAllUsers());
        reset({
          emailUsername: "",
          domain: "",
          password: "",
          confirmPassword: "",
          userId: userId,
        })
        onClose();
      }
    } catch (error) {
      showToast(typeof error === "string" ? error : "Failed to create additional email", "error");
    }
  };

  return (
    <div className="p-6 bg-white rounded-3xl dark:bg-gray-900 ">
      <div className="bg-white dark:bg-gray-900 rounded-lg shadow-sm">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          <div className="p-6">
            {/* User Information Section */}
            <div className="space-y-6">
              <div className="flex items-center gap-2">
                <User className="w-5 h-5 text-gray-700 dark:text-gray-300" />
                <h3 className="text-sm lg:text-base font-semibold">
                  User Information
                </h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    User Name
                  </label>
                  <div className="flex gap-2 items-start">
                    <div className="flex-1">
                      <input
                        {...register("emailUsername")}
                        placeholder="username"
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700"
                      />
                      {errors.emailUsername && (
                        <p className="mt-1 text-sm text-red-500">
                          {errors.emailUsername.message}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex items-center space-x-8">
                <label htmlFor="" className="mb-6 shrink-0">
                  Choose a Domain:
                </label>
                <select
                  {...register("domain")}
                  className="border border-gray-300 p-2 rounded-md dark:bg-gray-700 h-fit w-full mb-6"
                >
                  <option value="" disabled selected>
                    Select a domain
                  </option>
                  {currentDomains.map((domain) => (
                    <option className='dark:bg-gray-800' key={domain} value={domain}>
                      {domain}
                    </option>
                  ))}
                </select>
                {errors.domain && (
                  <p className="mt-1 text-sm text-red-500">
                    {errors.domain.message}
                  </p>
                )}
              </div>
            </div>

            {/* Password Section */}
            <div className="space-y-6 mt-8">
              <div className="flex items-center gap-2">
                <Lock className="w-5 h-5 text-gray-700 dark:text-gray-300" />
                <h3 className="text-sm lg:text-base font-semibold">Password</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Password
                  </label>
                  <input
                    type="password"
                    {...register("password")}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700"
                  />
                  {errors.password && (
                    <p className="mt-1 text-sm text-red-500">
                      {errors.password.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Confirm Password
                  </label>
                  <input
                    type="password"
                    {...register("confirmPassword")}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700"
                  />
                  {errors.confirmPassword && (
                    <p className="mt-1 text-sm text-red-500">
                      {errors.confirmPassword.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Or automatically generate a strong password with 16 characters
                </p>
                <div className="flex gap-4">
                  <input
                    type="text"
                    value={generatedPassword}
                    readOnly
                    placeholder="Generated password will appear here"
                    className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700"
                  />
                  <button
                    type="button"
                    onClick={generatePassword}
                    className="px-4 py-2 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    Generate
                  </button>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-4 mt-8">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? "Creating..." : "Create Additional Email"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EmailNewUser;
